import { http } from './client.js';

const data = (res) => res.data;

export const authApi = {
  login: (email, password) => http.post('/auth/login', { email, password }).then(data),
  me: (signal) => http.get('/auth/me', { signal }).then(data),
  logout: () => http.post('/auth/logout'),
};

export const productsApi = {
  /**
   * Without `per_page` → array of all matching products.
   * With `per_page` → Laravel paginator { data, current_page, last_page, total, from, to }.
   */
  list: (params = {}, signal) => http.get('/products', { params, signal }).then(data),
  get: (id, signal) => http.get(`/products/${id}`, { signal }).then(data),

  /** @param {FormData} formData */
  create: (formData) => http.post('/products', formData).then(data),

  /**
   * PHP does not parse multipart bodies on real PUT requests, so we POST
   * with Laravel's `_method=PUT` spoofing field instead.
   */
  update: (id, formData) => {
    formData.set('_method', 'PUT');
    return http.post(`/products/${id}`, formData).then(data);
  },

  remove: (id) => http.delete(`/products/${id}`),
};

function taxonomyApi(resource) {
  return {
    list: (signal) => http.get(`/${resource}`, { signal }).then(data),
    create: (name) => http.post(`/${resource}`, { name }).then(data),
    update: (id, name) => http.put(`/${resource}/${id}`, { name }).then(data),
    remove: (id) => http.delete(`/${resource}/${id}`),
  };
}

export const brandsApi = taxonomyApi('brands');
export const categoriesApi = taxonomyApi('categories');
