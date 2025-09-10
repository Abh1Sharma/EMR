import { useState, useEffect } from 'react'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import { Search, Filter } from 'lucide-react'
import toast from 'react-hot-toast'
import { boardApi } from '@/api/board'
import { BoardCard, EncounterStatus } from '@/types'
import PatientCard from '@/components/PatientCard'

const COLUMNS = [
  { id: 'triage' as EncounterStatus, title: 'Triage', color: 'bg-yellow-50 border-yellow-200' },
  { id: 'admitted' as EncounterStatus, title: 'Admitted', color: 'bg-blue-50 border-blue-200' },
  { id: 'ld' as EncounterStatus, title: 'L&D', color: 'bg-green-50 border-green-200' },
  { id: 'or' as EncounterStatus, title: 'OR', color: 'bg-red-50 border-red-200' },
  { id: 'recovery' as EncounterStatus, title: 'Recovery', color: 'bg-purple-50 border-purple-200' },
  { id: 'postpartum' as EncounterStatus, title: 'Postpartum', color: 'bg-pink-50 border-pink-200' },
  { id: 'discharged' as EncounterStatus, title: 'Discharged', color: 'bg-gray-50 border-gray-200' },
]

export default function UnitBoard() {
  const [cards, setCards] = useState<BoardCard[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  const loadBoard = async () => {
    try {
      setLoading(true)
      const data = await boardApi.getBoard({ search: searchTerm || undefined })
      setCards(data)
    } catch (error) {
      toast.error('Failed to load board data')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBoard()
  }, [])

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      loadBoard()
    }, 300)

    return () => clearTimeout(debounceTimer)
  }, [searchTerm])

  const handleDragEnd = async (result: any) => {
    const { destination, source, draggableId } = result

    if (!destination) return
    if (destination.droppableId === source.droppableId) return

    const card = cards.find(c => c.encounterId === draggableId)
    if (!card) return

    const toStatus = destination.droppableId as EncounterStatus

    try {
      // Optimistic update
      setCards(prevCards => 
        prevCards.map(c => 
          c.encounterId === draggableId 
            ? { ...c, status: toStatus }
            : c
        )
      )

      await boardApi.transferPatient({
        encounterId: draggableId,
        toStatus,
      })

      toast.success(`Patient transferred to ${COLUMNS.find(col => col.id === toStatus)?.title}`)
      loadBoard() // Refresh to get updated room assignment
    } catch (error: any) {
      // Revert optimistic update
      setCards(prevCards => 
        prevCards.map(c => 
          c.encounterId === draggableId 
            ? { ...c, status: source.droppableId }
            : c
        )
      )
      
      toast.error(error.response?.data?.detail || 'Transfer failed')
    }
  }

  const getCardsForColumn = (status: EncounterStatus) => {
    return cards.filter(card => card.status === status)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Unit Board</h1>
        
        {/* Search and filters */}
        <div className="flex items-center space-x-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by MRN or patient name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-10"
            />
          </div>
          
          <button className="btn btn-secondary btn-md">
            <Filter className="h-4 w-4 mr-2" />
            Filters
          </button>
        </div>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-7 gap-4 h-[calc(100vh-200px)]">
          {COLUMNS.map(column => (
            <div key={column.id} className={`flex flex-col rounded-lg border-2 ${column.color}`}>
              <div className="column-header">
                <h3>{column.title}</h3>
                <span className="text-xs text-gray-500">
                  {getCardsForColumn(column.id).length} patients
                </span>
              </div>
              
              <Droppable droppableId={column.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`flex-1 p-2 transition-colors ${
                      snapshot.isDraggingOver ? 'bg-primary-50' : ''
                    }`}
                  >
                    {getCardsForColumn(column.id).map((card, index) => (
                      <Draggable
                        key={card.encounterId}
                        draggableId={card.encounterId}
                        index={index}
                      >
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={snapshot.isDragging ? 'dragging' : ''}
                          >
                            <PatientCard card={card} />
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>
    </div>
  )
}