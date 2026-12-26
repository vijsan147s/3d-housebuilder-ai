import { create } from 'zustand'

export interface EditorObject {
    id: string
    type: 'wall' | 'room' | 'furniture' | 'window' | 'door'
    position: [number, number, number]
    rotation: [number, number, number]
    scale: [number, number, number]
    color?: string
    material?: Record<string, unknown>
    metadata?: Record<string, unknown>
}

interface EditorState {
    // Scene objects
    objects: EditorObject[]
    selectedObjectId: string | null
    selectedObjectIds: string[] // Multi-select support

    // Editor state
    currentTool: 'select' | 'move' | 'rotate' | 'scale' | 'wall' | 'room' | 'furniture' | 'window' | 'door' | 'measure' | 'delete'
    transformMode: 'translate' | 'rotate' | 'scale'
    activeSidePanel: 'none' | 'library' | 'settings' | 'ai-assist' | 'materials'
    isDrawing: boolean
    gridSize: number
    snapToGrid: boolean
    theme: 'light' | 'dark'

    // History for undo/redo
    history: EditorObject[][]
    historyIndex: number

    // Camera
    cameraPosition: [number, number, number]
    cameraTarget: [number, number, number]

    // Project metadata
    projectId: string | null
    projectTitle: string
    lastSaved: Date | null

    // Actions
    addObject: (object: EditorObject) => void
    removeObject: (id: string) => void
    updateObject: (id: string, updates: Partial<EditorObject>) => void
    selectObject: (id: string | null) => void
    selectMultiple: (ids: string[]) => void
    setTool: (tool: EditorState['currentTool']) => void
    setTransformMode: (mode: EditorState['transformMode']) => void
    setActiveSidePanel: (panel: EditorState['activeSidePanel']) => void
    setDrawing: (isDrawing: boolean) => void
    toggleGrid: () => void
    toggleSnap: () => void
    toggleTheme: () => void
    deleteSelected: () => void
    undo: () => void
    redo: () => void
    clearScene: () => void
    loadProject: (objects: EditorObject[], projectId: string, title: string) => void
    saveHistory: () => void
}

export const useEditorStore = create<EditorState>((set, get) => ({
    // Initial state
    objects: [],
    selectedObjectId: null,
    selectedObjectIds: [],
    currentTool: 'select',
    transformMode: 'translate',
    activeSidePanel: 'none',
    isDrawing: false,
    gridSize: 1,
    snapToGrid: true,
    theme: 'dark',
    history: [[]],
    historyIndex: 0,
    cameraPosition: [10, 10, 10],
    cameraTarget: [0, 0, 0],
    projectId: null,
    projectTitle: 'Untitled Project',
    lastSaved: null,

    // Add object to scene
    addObject: (object) => {
        set((state) => ({
            objects: [...state.objects, object],
        }))
        get().saveHistory()
    },

    // Remove object from scene
    removeObject: (id) => {
        const state = get()
        const initialCount = state.objects.length
        const newObjects = state.objects.filter((obj) => obj.id !== id)

        if (newObjects.length !== initialCount) {
            set((state) => ({
                objects: newObjects,
                selectedObjectId: state.selectedObjectId === id ? null : state.selectedObjectId,
                selectedObjectIds: state.selectedObjectIds.filter((objId) => objId !== id),
            }))
            get().saveHistory()
        }
    },

    // Update object properties
    updateObject: (id, updates) => {
        set((state) => ({
            objects: state.objects.map((obj) =>
                obj.id === id ? { ...obj, ...updates } : obj
            ),
        }))
        // Note: saveHistory is often called onMouseUp for transforms to avoid flooding history
    },

    // Select object
    selectObject: (id) => {
        set({ selectedObjectId: id, selectedObjectIds: id ? [id] : [] })
    },

    // Multi-select
    selectMultiple: (ids) => {
        set({ selectedObjectIds: ids, selectedObjectId: ids[0] || null })
    },

    // Set current tool
    setTool: (tool) => {
        set({ currentTool: tool })
        // Auto-switch transform mode based on tool
        if (tool === 'move') set({ transformMode: 'translate' })
        if (tool === 'rotate') set({ transformMode: 'rotate' })
        if (tool === 'scale') set({ transformMode: 'scale' })
    },

    // Set transform mode
    setTransformMode: (mode) => {
        set({ transformMode: mode })
    },

    // Set active side panel
    setActiveSidePanel: (panel) => {
        set({ activeSidePanel: panel })
    },

    // Set drawing state
    setDrawing: (isDrawing) => {
        set({ isDrawing })
    },

    // Toggle grid visibility
    toggleGrid: () => {
        set((state) => ({ gridSize: state.gridSize > 0 ? 0 : 1 }))
    },

    // Toggle snap to grid
    toggleSnap: () => {
        set((state) => ({ snapToGrid: !state.snapToGrid }))
    },

    // Toggle theme
    toggleTheme: () => {
        set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' }))
    },

    // Delete selected objects
    deleteSelected: () => {
        const state = get()
        const idsToDelete = state.selectedObjectIds.length > 0
            ? state.selectedObjectIds
            : state.selectedObjectId ? [state.selectedObjectId] : []

        if (idsToDelete.length === 0) return

        set((s) => ({
            objects: s.objects.filter((obj) => !idsToDelete.includes(obj.id)),
            selectedObjectId: null,
            selectedObjectIds: [],
        }))
        get().saveHistory()
    },

    // Undo
    undo: () => {
        const state = get()
        if (state.historyIndex > 0) {
            const newIndex = state.historyIndex - 1
            const historicalObjects = state.history[newIndex]

            set({
                objects: JSON.parse(JSON.stringify(historicalObjects)),
                historyIndex: newIndex,
                selectedObjectId: null,
                selectedObjectIds: [],
            })
        }
    },

    // Redo
    redo: () => {
        const state = get()
        if (state.historyIndex < state.history.length - 1) {
            const newIndex = state.historyIndex + 1
            const historicalObjects = state.history[newIndex]

            set({
                objects: JSON.parse(JSON.stringify(historicalObjects)),
                historyIndex: newIndex,
                selectedObjectId: null,
                selectedObjectIds: [],
            })
        }
    },

    // Clear scene
    clearScene: () => {
        set({
            objects: [],
            selectedObjectId: null,
            selectedObjectIds: [],
            history: [[]],
            historyIndex: 0,
        })
    },

    // Load project
    loadProject: (objects, projectId, title) => {
        const initialObjects = JSON.parse(JSON.stringify(objects))
        set({
            objects: initialObjects,
            projectId,
            projectTitle: title,
            history: [JSON.parse(JSON.stringify(initialObjects))],
            historyIndex: 0,
            selectedObjectId: null,
            selectedObjectIds: [],
        })
    },

    // Save state to history
    saveHistory: () => {
        const state = get()
        const currentObjects = JSON.stringify(state.objects)
        const lastHistoryObjects = JSON.stringify(state.history[state.historyIndex])

        // Only save if objects actually changed
        if (currentObjects === lastHistoryObjects) return

        const newHistory = state.history.slice(0, state.historyIndex + 1)
        newHistory.push(JSON.parse(currentObjects))

        // Limit history to 50 steps
        if (newHistory.length > 50) {
            newHistory.shift()
            set({ historyIndex: newHistory.length - 1 })
        } else {
            set({ historyIndex: newHistory.length - 1 })
        }

        set({ history: newHistory })
    },
}))

if (typeof window !== 'undefined') {
    ; (window as unknown as Record<string, unknown>).store = useEditorStore
}
