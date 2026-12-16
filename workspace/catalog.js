// Reuse the public Atlas entries. No personal records are queried by the tools.
const cache = new Map()
export function catalog(name) {
  if (!cache.has(name)) {
    cache.set(name, fetch(new URL('../universe/data/' + name + '.json', import.meta.url))
      .then(response => {
        if (!response.ok) throw Error(name + ': HTTP ' + response.status)
        return response.json()
      }).catch(error => {
        cache.delete(name)
        throw error
      }))
  }
  return cache.get(name)
}

export function star(id, lang) {
  return 'index.html?lang=' + lang + '#star=' + encodeURIComponent(id)
}

export const t = lang => (zh, en, ja) => ({zh,en,ja})[lang]

export function renderFormula(element, tex) {
  if (!window.katex) {
    element.textContent = tex
    return
  }
  window.katex.render(tex, element, {displayMode:true, throwOnError:false, trust:false})
}
