let _dirty = false
export const getEditDirty = () => _dirty
export const setEditDirty = (v: boolean) => { _dirty = v }
