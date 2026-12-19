import { useEffect, useRef, useState } from 'react'
import { FiBook, FiBookOpen, FiPlus, FiTag, FiX } from 'react-icons/fi'
import { compressCoverImage } from '../../utils/compressCoverImage.js'
import '../manga/MangaModal.css'
import './AddCategoryModal.css'

function AddCategoryModal({ isOpen, editing, categories, onClose, onAdd }) {
  const [name, setName] = useState(editing?.name ?? '')
  const [cover, setCover] = useState(editing?.coverUrl ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const heading = editing ? '編輯分類' : '新增分類'
  const [useManga, setUseManga] = useState(editing?.types.includes('manga') ?? true)
  const [useBook, setUseBook] = useState(editing?.types.includes('book') ?? false)
  const nameInputRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return undefined
    const focusFrame = requestAnimationFrame(() => nameInputRef.current?.focus())

    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      cancelAnimationFrame(focusFrame)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  function resetAndClose() {
    onClose()
  }

  async function loadCover(file) {
    if (!file || busy) return
    setBusy(true)
    setError('')
    try {
      setCover(await compressCoverImage(file))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) {
      nameInputRef.current?.focus()
      return
    }
    if (categories.some((category) => category.id !== editing?.id && category.name === trimmedName)) {
      setError('已有同名分類，請換個名稱。')
      nameInputRef.current?.focus()
      return
    }

    const types = []
    if (useManga) types.push('manga')
    if (useBook) types.push('book')
    if (busy) return
    setBusy(true)
    const didSave = await onAdd({
      name: trimmedName,
      types: types.length ? types : ['manga'],
      coverUrl: cover.trim(),
      ...(!editing && { count: 0 }),
    })
    setBusy(false)
    if (didSave !== false) resetAndClose()
  }

  return (
    <div
      className={isOpen ? 'modal-backdrop open' : 'modal-backdrop'}
      aria-hidden={!isOpen}
      onMouseDown={(event) => event.target === event.currentTarget && resetAndClose()}
    >
      <section className="modal-card" role="dialog" aria-modal="true" aria-label={heading}>
        <button className="modal-close" type="button" aria-label="關閉" onClick={resetAndClose}>
          <FiX aria-hidden="true" />
        </button>
        <form className="category-modal-inner" onSubmit={handleSubmit}
          onPaste={(event) => {
            const file = event.clipboardData.files[0]
            if (file?.type.startsWith('image/')) {
              event.preventDefault()
              loadCover(file)
            }
          }}>
          <div className="modal-eyebrow icon-label"><FiTag aria-hidden="true" /> {heading}</div>
          <input
            ref={nameInputRef}
            className="title-input category-title-input"
            value={name}
            placeholder="輸入分類名稱…"
            required
            onChange={(event) => setName(event.target.value)}
          />

          <div className="form-field category-type-field">
            <label htmlFor="category-cover">分類封面</label>
            {cover && <img className="category-preview" src={cover} alt="封面預覽" />}
            <input id="category-cover" type="url" placeholder="貼上圖片網址或直接貼上圖片"
              disabled={busy} value={cover.startsWith('data:') ? '' : cover}
              onChange={(event) => setCover(event.target.value)} />
            <div className="checkbox-grid">
              <label className="type-check">上傳圖片
                <input type="file" accept="image/*" hidden disabled={busy}
                  onChange={(event) => {
                    loadCover(event.target.files[0])
                    event.target.value = ''
                  }} />
              </label>
              {cover && <button type="button" className="type-check" disabled={busy}
                onClick={() => setCover('')}>移除封面</button>}
            </div>
          </div>
          {error && <p role="alert">{error}</p>}
          <div className="form-field category-type-field">
            <span className="field-label">套用範圍</span>
            <div className="checkbox-grid">
              <label className="type-check">
                <input type="checkbox" checked={useManga} onChange={(event) => setUseManga(event.target.checked)} />
                <FiBookOpen aria-hidden="true" /> 追漫
              </label>
              <label className="type-check">
                <input type="checkbox" checked={useBook} onChange={(event) => setUseBook(event.target.checked)} />
                <FiBook aria-hidden="true" /> 實體書
              </label>
            </div>
          </div>

          <div className="modal-actions">
            <button className="btn-cancel" type="button" onClick={resetAndClose}>取消</button>
            <button className="btn-submit button-with-icon" type="submit" disabled={busy}>
              {busy ? '處理中…' : editing ? '儲存變更' : <><FiPlus /> 新增分類</>}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default AddCategoryModal
