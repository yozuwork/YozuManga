import { doc, serverTimestamp, writeBatch } from 'firebase/firestore'
import { db } from '../lib/firebase.js'
import { createCollectionService } from './firestoreService.js'

const categoryService = createCollectionService('categories')

export const getCategories = categoryService.getAll
export const addCategory = categoryService.add
export async function updateCategory(id, data, changes) {
  const batch = writeBatch(db)
  batch.update(doc(db, 'categories', id), { ...data, updatedAt: serverTimestamp() })
  for (const [collection, updates] of Object.entries(changes)) {
    for (const [workId, fields] of updates) {
      batch.update(doc(db, collection, workId), fields)
    }
  }
  await batch.commit()
}
export const deleteCategory = categoryService.remove
export const deleteCategories = categoryService.removeMany
export const reorderCategories = categoryService.reorder
