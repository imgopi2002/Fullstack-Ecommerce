import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { parseApiError } from '../../api/client.js';
import { useApi } from '../../hooks/useApi.js';
import { useToast } from '../../context/ToastContext.jsx';
import { PageHeader } from '../../components/admin/AdminLayout.jsx';
import Modal from '../../components/ui/Modal.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import Icon from '../../components/ui/Icon.jsx';
import { ErrorState, LoadingBlock, Spinner } from '../../components/ui/Feedback.jsx';

/**
 * Shared CRUD page for brands and categories.
 * props: singular ("Brand"), plural ("Brands"), api (brandsApi | categoriesApi), filterParam ("brand" | "category")
 */
export default function TaxonomyPage({ singular, plural, api, filterParam, description }) {
  const toast = useToast();
  const { data, loading, error, retry } = useApi((signal) => api.list(signal), [api]);

  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');

  const [newName, setNewName] = useState('');
  const [createError, setCreateError] = useState('');
  const [creating, setCreating] = useState(false);

  const [editing, setEditing] = useState(null);
  const [editName, setEditName] = useState('');
  const [editError, setEditError] = useState('');
  const [saving, setSaving] = useState(false);

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    if (data) setItems(data);
  }, [data]);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return term ? items.filter((i) => i.name.toLowerCase().includes(term) || String(i.id) === term.replace('#', '')) : items;
  }, [items, search]);

  const sortByName = (list) => [...list].sort((a, b) => a.name.localeCompare(b.name));
  const lower = singular.toLowerCase();

  const create = async (e) => {
    e.preventDefault();
    if (!newName.trim()) {
      setCreateError(`${singular} name is required.`);
      return;
    }
    setCreating(true);
    setCreateError('');
    try {
      const item = await api.create(newName.trim());
      setItems((list) => sortByName([...list, { products_count: 0, active_products_count: 0, ...item }]));
      setNewName('');
      toast({ title: `${singular} added`, message: `“${item.name}” was created with ID ${item.id}.` });
    } catch (err) {
      const { message, fieldErrors } = parseApiError(err);
      setCreateError(fieldErrors.name || message);
    } finally {
      setCreating(false);
    }
  };

  const save = async (e) => {
    e.preventDefault();
    if (!editName.trim()) {
      setEditError(`${singular} name is required.`);
      return;
    }
    setSaving(true);
    setEditError('');
    try {
      const updated = await api.update(editing.id, editName.trim());
      setItems((list) => sortByName(list.map((i) => (i.id === updated.id ? { ...i, ...updated } : i))));
      toast({ title: `${singular} updated`, message: `“${updated.name}” saved.` });
      setEditing(null);
    } catch (err) {
      const { message, fieldErrors } = parseApiError(err);
      setEditError(fieldErrors.name || message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setDeleting(true);
    setDeleteError('');
    try {
      await api.remove(toDelete.id);
      setItems((list) => list.filter((i) => i.id !== toDelete.id));
      toast({ title: `${singular} deleted`, message: `“${toDelete.name}” was removed.` });
      setToDelete(null);
    } catch (err) {
      setDeleteError(parseApiError(err).message);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingBlock label={`Loading ${plural.toLowerCase()}…`} />;
  if (error) return <ErrorState title={`Couldn't load ${plural.toLowerCase()}`} message={error.message} onRetry={retry} />;

  return (
    <>
      <PageHeader title={plural} description={description} />

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
        {/* Add new */}
        <section className="card xl:sticky xl:top-24">
          <h2 className="panel-title">Add new {lower}</h2>
          <form onSubmit={create} noValidate className="space-y-4 p-5">
            <div>
              <label htmlFor="new-name" className="label">
                Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="new-name"
                value={newName}
                maxLength={100}
                onChange={(e) => {
                  setNewName(e.target.value);
                  setCreateError('');
                }}
                className={`input ${createError ? 'input-error' : ''}`}
                placeholder={`e.g. ${singular === 'Brand' ? 'Sonora' : 'Audio'}`}
              />
              {createError ? <p className="mt-1 text-xs text-rose-600">{createError}</p> : <p className="mt-1 text-xs text-zinc-500">The name as it appears in your store. Must be unique.</p>}
            </div>
            <button type="submit" disabled={creating} className="btn btn-primary w-full">
              {creating ? <Spinner className="h-4 w-4" /> : <Icon name="plus" className="h-4 w-4" />}
              Add new {lower}
            </button>
          </form>
        </section>

        {/* List */}
        <section className="card">
          <div className="flex flex-col gap-3 border-b border-zinc-200 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-zinc-500">
              {items.length} {items.length === 1 ? lower : plural.toLowerCase()}
            </p>
            <div className="relative sm:w-64">
              <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={`Search ${plural.toLowerCase()}…`} className="input pl-9" />
            </div>
          </div>

          {visible.length === 0 ? (
            <p className="px-5 py-14 text-center text-sm text-zinc-500">{items.length === 0 ? `No ${plural.toLowerCase()} yet. Add your first one.` : 'Nothing matches your search.'}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-medium uppercase tracking-wide text-zinc-500">
                  <tr>
                    <th className="w-16 px-4 py-3 sm:w-20">ID</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="hidden px-4 py-3 sm:table-cell">Products</th>
                    <th className="hidden px-4 py-3 md:table-cell">Created</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {visible.map((item) => (
                    <tr key={item.id} className="hover:bg-zinc-50/70">
                      <td className="px-4 py-3 font-mono text-xs text-zinc-500">#{item.id}</td>
                      <td className="px-4 py-3">
                        <span className="font-medium text-zinc-900">{item.name}</span>
                        <span className="block text-xs text-zinc-500 sm:hidden">
                          {item.products_count ?? 0} {item.products_count === 1 ? 'product' : 'products'}
                        </span>
                      </td>
                      <td className="hidden whitespace-nowrap px-4 py-3 sm:table-cell">
                        {item.products_count > 0 ? (
                          <Link to={`/admin/products?${filterParam}=${item.id}`} className="text-zinc-700 underline-offset-2 hover:underline">
                            {item.products_count} {item.products_count === 1 ? 'product' : 'products'}
                          </Link>
                        ) : (
                          <span className="text-zinc-400">0 products</span>
                        )}
                      </td>
                      <td className="hidden whitespace-nowrap px-4 py-3 text-zinc-500 md:table-cell">{item.created_at ? new Date(item.created_at).toLocaleDateString() : '—'}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditing(item);
                              setEditName(item.name);
                              setEditError('');
                            }}
                            className="rounded p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
                            title="Edit"
                          >
                            <Icon name="edit" className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError('');
                              setToDelete(item);
                            }}
                            className="rounded p-2 text-zinc-500 hover:bg-rose-50 hover:text-rose-600"
                            title="Delete"
                          >
                            <Icon name="trash" className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <Modal
        open={Boolean(editing)}
        title={`Edit ${lower} #${editing?.id ?? ''}`}
        onClose={() => !saving && setEditing(null)}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)} disabled={saving}>
              Cancel
            </button>
            <button type="submit" form="edit-taxonomy" className="btn btn-primary" disabled={saving}>
              {saving && <Spinner className="h-4 w-4" />}
              Save changes
            </button>
          </>
        }
      >
        <form id="edit-taxonomy" onSubmit={save} noValidate>
          <label htmlFor="edit-name" className="label">
            Name
          </label>
          <input
            id="edit-name"
            autoFocus
            value={editName}
            maxLength={100}
            onChange={(e) => {
              setEditName(e.target.value);
              setEditError('');
            }}
            className={`input ${editError ? 'input-error' : ''}`}
          />
          {editError && <p className="mt-1 text-xs text-rose-600">{editError}</p>}
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete ${lower}`}
        message={
          toDelete?.products_count > 0 ? (
            <>
              <strong className="text-zinc-900">{toDelete.name}</strong> is used by {toDelete.products_count} product(s). Reassign or delete those products first — the server will refuse this deletion otherwise.
            </>
          ) : (
            <>
              Are you sure you want to delete <strong className="text-zinc-900">{toDelete?.name}</strong>? This cannot be undone.
            </>
          )
        }
        busy={deleting}
        error={deleteError}
        onConfirm={remove}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
