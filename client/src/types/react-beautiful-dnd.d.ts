declare module 'react-beautiful-dnd' {
  import { ReactNode } from 'react'

  export interface DropResult {
    draggableId: string
    type: string
    source: {
      droppableId: string
      index: number
    }
    destination?: {
      droppableId: string
      index: number
    } | null
    reason: 'DROP' | 'CANCEL'
  }

  export interface DraggableProvided {
    innerRef: (element?: HTMLElement | null) => void
    draggableProps: any
    dragHandleProps: any
  }

  export interface DraggableStateSnapshot {
    isDragging: boolean
    isDropAnimating: boolean
    dropAnimation?: any
    draggingOver?: string
    combineWith?: string
    combineTargetFor?: string
    mode?: 'FLUID' | 'SNAP'
  }

  export interface DroppableProvided {
    innerRef: (element?: HTMLElement | null) => void
    droppableProps: any
    placeholder?: ReactNode
  }

  export interface DroppableStateSnapshot {
    isDraggingOver: boolean
    draggingOverWith?: string
    draggingFromThisWith?: string
    isUsingPlaceholder: boolean
  }

  export interface DragDropContextProps {
    onDragEnd: (result: DropResult) => void
    onDragStart?: (start: any) => void
    onDragUpdate?: (update: any) => void
    children: ReactNode
  }

  export interface DroppableProps {
    droppableId: string
    type?: string
    mode?: 'standard' | 'virtual'
    isDropDisabled?: boolean
    isCombineEnabled?: boolean
    direction?: 'vertical' | 'horizontal'
    ignoreContainerClipping?: boolean
    renderClone?: (provided: DraggableProvided, snapshot: DraggableStateSnapshot, rubric: any) => ReactNode
    children: (provided: DroppableProvided, snapshot: DroppableStateSnapshot) => ReactNode
  }

  export interface DraggableProps {
    draggableId: string
    index: number
    isDragDisabled?: boolean
    isCombineEnabled?: boolean
    disableInteractiveElementBlocking?: boolean
    shouldRespectForcePress?: boolean
    children: (provided: DraggableProvided, snapshot: DraggableStateSnapshot) => ReactNode
  }

  export const DragDropContext: React.FC<DragDropContextProps>
  export const Droppable: React.FC<DroppableProps>
  export const Draggable: React.FC<DraggableProps>
}
