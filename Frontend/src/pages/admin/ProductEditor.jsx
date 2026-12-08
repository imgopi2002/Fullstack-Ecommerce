import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { brandsApi, categoriesApi, productsApi } from '../../api/catalog.js';
import { parseApiError } from '../../api/client.js';
import { useApi } from '../../hooks/useApi.js';
import { useToast } from '../../context/ToastContext.jsx';
import { PageHeader } from '../../components/admin/AdminLayout.jsx';
import SelectBox from '../../components/ui/SelectBox.jsx';
import ProductImage from '../../components/ui/ProductImage.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import ProductCard from '../../components/store/ProductCard.jsx';
import StorefrontPreview from '../../components/admin/StorefrontPreview.jsx';
import Icon from '../../components/ui/Icon.jsx';
import { Alert, ErrorState, LoadingBlock, Spinner } from '../../components/ui/Feedback.jsx';
import { buildSku, randomSuffix } from '../../utils/sku.js';
import { currencySymbol } from '../../utils/format.js';

const EMPTY = { name: '', brand_id: '', category_id: '', price: '', stock: '', description: '', is_active: true };
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

function Panel({ title, children, action, className = "" }) {
  return (
    <section className={`card ${className}`}>
      <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-3.5">
        <h2 className="text-sm font-semibold text-zinc-900">{title}</h2>
        {action}
      </div>
      <div className="space-y-4 p-5">{children}</div>
    </section>
  );
}

function FieldError({ children }) {
  return children ? <p className="mt-1 text-xs text-rose-600">{children}</p> : null;
}

export default function ProductEditor() {
  const { id } = useParams();
  const isEdit = Boolean(id);

  const { data, loading, error, retry } = useApi(
    (signal) =>
      Promise.all([
        isEdit ? productsApi.get(id, signal) : Promise.resolve(null),
        brandsApi.list(signal),
        categoriesApi.list(signal),
        productsApi.list({}, signal),
      ]),
    [id],
  );

  if (loading) return <LoadingBlock label={isEdit ? 'Loading product…' : 'Preparing form…'} />;
  if (error) {
    return (
      <>
        <PageHeader title={isEdit ? 'Edit product' : 'Add new product'} back={{ to: '/admin/products', label: 'All products' }} />
        <ErrorState title={error.status === 404 ? 'Product not found' : "Couldn't load the form"} message={error.message} onRetry={error.status === 404 ? undefined : retry} />
      </>
    );
  }

  const [product, brands, categories, products] = data;
  return <ProductForm key={id || 'new'} product={product} initialBrands={brands} initialCategories={categories} products={products} />;
}

function ProductForm({ product, initialBrands, initialCategories, products }) {
  const isEdit = Boolean(product);
  const navigate = useNavigate();
  const toast = useToast();
  const fileInputRef = useRef(null);

  const [brands, setBrands] = useState(initialBrands);
  const [categories, setCategories] = useState(initialCategories);
  const [initialValues] = useState(() =>
    product
      ? {
          name: product.name ?? '',
          brand_id: String(product.brand_id ?? ''),
          category_id: String(product.category_id ?? ''),
          price: String(product.price ?? ''),
          stock: String(product.stock ?? ''),
          description: product.description ?? '',
          is_active: Boolean(product.is_active),
        }
      : EMPTY,
  );
  const [values, setValues] = useState(initialValues);
  const [previewOpen, setPreviewOpen] = useState(false);

  // SKU: auto-generated from brand/category/name unless edited by hand (or editing an existing product).
  const [skuManual, setSkuManual] = useState(isEdit);
  const [manualSku, setManualSku] = useState(product?.sku ?? '');
  const [suffix, setSuffix] = useState(() => randomSuffix());

  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [dragging, setDragging] = useState(false);

  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => () => previewUrl && URL.revokeObjectURL(previewUrl), [previewUrl]);

  const brandName = brands.find((b) => String(b.id) === values.brand_id)?.name;
  const categoryName = categories.find((c) => String(c.id) === values.category_id)?.name;

  const takenSkus = useMemo(() => new Set(products.filter((p) => p.id !== product?.id).map((p) => p.sku)), [products, product]);

  const autoSku = useMemo(() => {
    const make = (s) => buildSku({ brandName, categoryName, productName: values.name, suffix: s });
    let candidate = make(suffix);
    for (let i = 0; takenSkus.has(candidate) && i < 20; i++) candidate = make(randomSuffix());
    return candidate;
  }, [suffix, brandName, categoryName, values.name, takenSkus]);

  const sku = skuManual ? manualSku : autoSku;

  const setField = (field, value) => {
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const acceptFile = (file) => {
    if (!file) return;
    let problem = '';
    if (!ACCEPTED_TYPES.includes(file.type)) problem = 'Please choose a JPEG, PNG or WEBP image.';
    else if (file.size > MAX_IMAGE_BYTES) problem = `Image is ${(file.size / 1024 / 1024).toFixed(1)} MB — the maximum is 2 MB.`;
    if (problem) {
      setErrors((e) => ({ ...e, image: problem }));
      return;
    }
    setErrors((e) => ({ ...e, image: undefined }));
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setRemoveImage(false);
  };

  const clearSelectedFile = () => {
    setImageFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const existingImage = isEdit && !removeImage ? product.image_url : null;
  const shownImage = previewUrl || existingImage;

  // The product as the storefront would show it, built from the current (unsaved) form values.
  const brand = brands.find((b) => String(b.id) === values.brand_id);
  const category = categories.find((c) => String(c.id) === values.category_id);
  const previewProduct = {
    id: product?.id ?? null,
    name: values.name.trim() || 'Untitled product',
    sku: sku.trim(),
    price: Number(values.price) || 0,
    stock: Math.max(0, parseInt(values.stock, 10) || 0),
    description: values.description,
    is_active: values.is_active,
    image_url: shownImage,
    brand_id: brand?.id ?? null,
    category_id: category?.id ?? null,
    brand: brand ? { id: brand.id, name: brand.name } : null,
    category: category ? { id: category.id, name: category.name } : null,
  };
  const otherProducts = useMemo(() => products.filter((p) => p.id !== product?.id), [products, product]);
  const hasChanges =
    !isEdit ||
    Boolean(imageFile) ||
    removeImage ||
    sku !== (product?.sku ?? '') ||
    Object.keys(initialValues).some((k) => String(values[k]) !== String(initialValues[k]));

  const createBrand = async (name) => {
    try {
      const item = await brandsApi.create(name);
      setBrands((list) => [...list, item].sort((a, b) => a.name.localeCompare(b.name)));
      toast({ title: 'Brand added', message: `“${item.name}” (ID ${item.id}) was created.` });
      return item;
    } catch (err) {
      const { message, fieldErrors } = parseApiError(err);
      throw new Error(fieldErrors.name || message);
    }
  };

  const createCategory = async (name) => {
    try {
      const item = await categoriesApi.create(name);
      setCategories((list) => [...list, item].sort((a, b) => a.name.localeCompare(b.name)));
      toast({ title: 'Category added', message: `“${item.name}” (ID ${item.id}) was created.` });
      return item;
    } catch (err) {
      const { message, fieldErrors } = parseApiError(err);
      throw new Error(fieldErrors.name || message);
    }
  };

  const validate = () => {
    const e = {};
    if (!values.name.trim()) e.name = 'Product name is required.';
    if (!values.brand_id) e.brand_id = 'Please choose a brand.';
    if (!values.category_id) e.category_id = 'Please choose a category.';
    if (values.price === '' || Number.isNaN(Number(values.price)) || Number(values.price) < 0) e.price = 'Enter a valid price (0 or more).';
    if (!/^\d+$/.test(String(values.stock).trim())) e.stock = 'Stock must be a whole number (0 or more).';
    return e;
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const clientErrors = validate();
    if (Object.keys(clientErrors).length) {
      setErrors(clientErrors);
      setFormError('Please fix the highlighted fields.');
      return;
    }

    const fd = new FormData();
    fd.append('name', values.name.trim());
    fd.append('sku', sku.trim());
    fd.append('brand_id', values.brand_id);
    fd.append('category_id', values.category_id);
    fd.append('price', values.price);
    fd.append('stock', String(values.stock).trim());
    fd.append('description', values.description);
    fd.append('is_active', values.is_active ? '1' : '0');
    if (imageFile) fd.append('image', imageFile);
    else if (removeImage) fd.append('remove_image', '1');

    setSubmitting(true);
    try {
      const saved = isEdit ? await productsApi.update(product.id, fd) : await productsApi.create(fd);
      toast({ title: isEdit ? 'Product updated' : 'Product published', message: `“${saved.name}” · SKU ${saved.sku}` });
      navigate('/admin/products');
    } catch (err) {
      const { message, fieldErrors } = parseApiError(err);
      setErrors(fieldErrors);
      setFormError(Object.keys(fieldErrors).length ? 'Please fix the highlighted fields.' : message);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  const doDelete = async () => {
    setDeleting(true);
    setDeleteError('');
    try {
      await productsApi.remove(product.id);
      toast({ title: 'Product deleted', message: `“${product.name}” was removed.` });
      navigate('/admin/products');
    } catch (err) {
      setDeleteError(parseApiError(err).message);
      setDeleting(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      <PageHeader
        title={isEdit ? 'Edit product' : 'Add new product'}
        description={isEdit ? `Product ID ${product.id} · SKU ${product.sku}` : 'Fill in the details below and publish to your store.'}
        back={{ to: '/admin/products', label: 'All products' }}
        actions={
          <>
            <button type="button" onClick={() => setPreviewOpen(true)} className="btn btn-secondary">
              <Icon name="eye" className="h-4 w-4" />
              Preview
            </button>
            {isEdit && (
              <a href={`/product/${product.id}`} target="_blank" rel="noreferrer" className="btn btn-ghost" title="Open the saved version in a new tab">
                <Icon name="external" className="h-4 w-4" />
                View live
              </a>
            )}
          </>
        }
      />

      {formError && (
        <div className="mb-6">
          <Alert>{formError}</Alert>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Main column */}
        <div className="space-y-6">
          <Panel title="Product details">
            <div>
              <label htmlFor="name" className="label">
                Product name <span className="text-rose-500">*</span>
              </label>
              <input id="name" className={`input h-11 text-base ${errors.name ? 'input-error' : ''}`} value={values.name} onChange={(e) => setField('name', e.target.value)} maxLength={255} placeholder="e.g. Aurora Wireless Headphones" />
              <FieldError>{errors.name}</FieldError>
            </div>
            <div>
              <label htmlFor="description" className="label">
                Description
              </label>
              <textarea id="description" rows={8} className={`input resize-y leading-relaxed ${errors.description ? 'input-error' : ''}`} value={values.description} onChange={(e) => setField('description', e.target.value)} maxLength={5000} placeholder="Describe the product. Leave a blank line between paragraphs — the first paragraph is shown as the summary on the product page." />
              <div className="mt-1 flex justify-between">
                <FieldError>{errors.description}</FieldError>
                <span className="ml-auto text-xs text-zinc-400">{values.description.length}/5000</span>
              </div>
            </div>
          </Panel>

          <Panel title="Pricing & inventory">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="price" className="label">
                  Regular price <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-zinc-400">{currencySymbol}</span>
                  <input id="price" type="number" inputMode="decimal" min="0" step="0.01" className={`input pl-7 ${errors.price ? 'input-error' : ''}`} value={values.price} onChange={(e) => setField('price', e.target.value)} placeholder="0.00" />
                </div>
                <FieldError>{errors.price}</FieldError>
              </div>
              <div>
                <label htmlFor="stock" className="label">
                  Stock quantity <span className="text-rose-500">*</span>
                </label>
                <input id="stock" type="number" inputMode="numeric" min="0" step="1" className={`input ${errors.stock ? 'input-error' : ''}`} value={values.stock} onChange={(e) => setField('stock', e.target.value)} placeholder="0" />
                <FieldError>{errors.stock}</FieldError>
              </div>
            </div>

            <div>
              <label htmlFor="sku" className="label">
                SKU
              </label>
              <div className="flex gap-2">
                <input
                  id="sku"
                  className={`input font-mono uppercase ${errors.sku ? 'input-error' : ''}`}
                  value={sku}
                  maxLength={64}
                  onChange={(e) => {
                    setSkuManual(true);
                    setManualSku(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ''));
                    setErrors((er) => ({ ...er, sku: undefined }));
                  }}
                />
                <button
                  type="button"
                  className="btn btn-secondary shrink-0"
                  onClick={() => {
                    setSkuManual(false);
                    setSuffix(randomSuffix());
                    setErrors((er) => ({ ...er, sku: undefined }));
                  }}
                  title="Generate a new unique SKU"
                >
                  <Icon name="refresh" className="h-4 w-4" />
                  Generate
                </button>
              </div>
              {errors.sku ? (
                <FieldError>{errors.sku}</FieldError>
              ) : (
                <p className="mt-1 text-xs text-zinc-500">
                  {skuManual ? 'Custom SKU. Click Generate to create a new one.' : 'Auto-generated from brand, category and product name (BRAND-CATEGORY-NAME-RANDOM).'}
                </p>
              )}
            </div>
          </Panel>
        </div>

        {/* Side column */}
        <div className="flex flex-col gap-6">
          <Panel title="Publish" className="order-last lg:order-first">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-900">Visibility</p>
                <p className="text-xs text-zinc-500">{values.is_active ? 'Shown in the store' : 'Hidden from customers'}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={values.is_active}
                onClick={() => setField('is_active', !values.is_active)}
                className={`relative h-6 w-11 rounded-full transition ${values.is_active ? 'bg-emerald-600' : 'bg-zinc-300'}`}
              >
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${values.is_active ? 'left-[22px]' : 'left-0.5'}`} />
              </button>
            </div>
            {isEdit && (
              <dl className="space-y-1 border-t border-zinc-100 pt-4 text-xs text-zinc-500">
                <div className="flex justify-between">
                  <dt>Created</dt>
                  <dd>{new Date(product.created_at).toLocaleString()}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Last updated</dt>
                  <dd>{new Date(product.updated_at).toLocaleString()}</dd>
                </div>
              </dl>
            )}
            <div className="flex items-center gap-2 border-t border-zinc-100 pt-4">
              {isEdit && (
                <button type="button" onClick={() => setConfirmDelete(true)} className="text-sm font-medium text-rose-600 hover:text-rose-700 hover:underline">
                  Delete
                </button>
              )}
              <Link to="/admin/products" className="btn btn-ghost ml-auto">
                Cancel
              </Link>
              <button type="submit" disabled={submitting} className="btn btn-primary">
                {submitting && <Spinner className="h-4 w-4" />}
                {isEdit ? 'Update' : 'Publish'}
              </button>
            </div>
          </Panel>

          <Panel title="Brand" action={<Link to="/admin/brands" className="text-xs font-medium text-zinc-500 hover:text-zinc-900">Manage brands</Link>}>
            <div>
              <SelectBox id="brand_id" entity="brand" options={brands} value={values.brand_id} onChange={(v) => setField('brand_id', v)} onCreate={createBrand} invalid={Boolean(errors.brand_id)} />
              <FieldError>{errors.brand_id}</FieldError>
            </div>
          </Panel>

          <Panel title="Category" action={<Link to="/admin/categories" className="text-xs font-medium text-zinc-500 hover:text-zinc-900">Manage categories</Link>}>
            <div>
              <SelectBox id="category_id" entity="category" options={categories} value={values.category_id} onChange={(v) => setField('category_id', v)} onCreate={createCategory} invalid={Boolean(errors.category_id)} />
              <FieldError>{errors.category_id}</FieldError>
            </div>
          </Panel>

          <Panel title="Product image">
            {shownImage ? (
              <div className="relative overflow-hidden rounded-md border border-zinc-200">
                <ProductImage src={shownImage} alt="Product image preview" className="aspect-square w-full" />
                {previewUrl && <span className="absolute left-2 top-2 rounded bg-blue-600 px-2 py-0.5 text-[11px] font-medium text-white">New — not saved yet</span>}
              </div>
            ) : (
              <label
                htmlFor="image"
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  acceptFile(e.dataTransfer.files?.[0]);
                }}
                className={`flex aspect-square cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed px-4 text-center transition ${
                  dragging ? 'border-blue-500 bg-blue-50' : errors.image ? 'border-rose-300 bg-rose-50' : 'border-zinc-300 bg-zinc-50 hover:border-zinc-400'
                }`}
              >
                <Icon name="upload" className="h-8 w-8 text-zinc-400" />
                <p className="mt-3 text-sm font-medium text-zinc-700">Drop an image here or click to upload</p>
                <p className="mt-1 text-xs text-zinc-500">JPEG, PNG or WEBP · max 2 MB</p>
              </label>
            )}

            <input ref={fileInputRef} id="image" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => acceptFile(e.target.files?.[0])} />
            <FieldError>{errors.image}</FieldError>

            {imageFile && (
              <p className="truncate text-xs text-zinc-500">
                {imageFile.name} · {(imageFile.size / 1024).toFixed(0)} KB
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              {shownImage && (
                <label htmlFor="image" className="btn btn-secondary cursor-pointer">
                  Replace image
                </label>
              )}
              {imageFile && (
                <button type="button" onClick={clearSelectedFile} className="btn btn-ghost text-rose-600">
                  Discard
                </button>
              )}
              {!imageFile && existingImage && (
                <button type="button" onClick={() => setRemoveImage(true)} className="btn btn-ghost text-rose-600">
                  Remove image
                </button>
              )}
            </div>
            {removeImage && !imageFile && (
              <p className="text-xs text-amber-700">
                The current image will be removed when you update.{' '}
                <button type="button" className="font-medium underline" onClick={() => setRemoveImage(false)}>
                  Undo
                </button>
              </p>
            )}
          </Panel>

          <Panel
            title="Storefront preview"
            action={
              <button type="button" onClick={() => setPreviewOpen(true)} className="text-xs font-medium text-zinc-500 hover:text-zinc-900">
                Full preview
              </button>
            }
          >
            <div className="mx-auto w-full max-w-[240px]">
              <ProductCard product={previewProduct} preview />
            </div>
            <button type="button" onClick={() => setPreviewOpen(true)} className="btn btn-secondary w-full">
              <Icon name="eye" className="h-4 w-4" />
              Preview product page
            </button>
          </Panel>
        </div>
      </div>

      <StorefrontPreview open={previewOpen} onClose={() => setPreviewOpen(false)} product={previewProduct} otherProducts={otherProducts} unsaved={hasChanges} />

      {isEdit && (
        <ConfirmDialog
          open={confirmDelete}
          title="Delete product"
          message={
            <>
              Are you sure you want to delete <strong className="text-zinc-900">{product.name}</strong>? Its image will also be removed. This cannot be undone.
            </>
          }
          busy={deleting}
          error={deleteError}
          onConfirm={doDelete}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
    </form>
  );
}
