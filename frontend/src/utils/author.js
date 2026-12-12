/**
 * Etiqueta visible del autor (plan §5.11): "You" para el propio autor y
 * "Author #<id>" mientras el backend no exponga un nombre visible (decisión 10).
 * @param {{ user_id?: number | string } | null | undefined} article
 * @param {{ user_id?: number | string } | null | undefined} session
 * @returns {string}
 */
export function author_label(article, session) {
  if (session && String(session.user_id) === String(article?.user_id)) {
    return "You";
  }

  return `Author #${article?.user_id}`;
}
