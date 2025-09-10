import { Link } from 'react-router-dom'
import { BoardCard } from '@/types'
import { Calendar, Clock, User, FileText } from 'lucide-react'
import { format, parseISO } from 'date-fns'

interface PatientCardProps {
  card: BoardCard
}

export default function PatientCard({ card }: PatientCardProps) {
  const formatGA = () => {
    if (card.egaWeeks) {
      const days = card.egaDays || 0
      return `${card.egaWeeks}+${days}`
    }
    return ''
  }

  const formatLastExam = () => {
    if (!card.lastExam) return ''
    try {
      return format(parseISO(card.lastExam), 'HH:mm')
    } catch {
      return ''
    }
  }

  const getStripStatusColor = () => {
    switch (card.stripStatus) {
      case 'normal': return 'status-normal'
      case 'atypical': return 'status-atypical'
      case 'abnormal': return 'status-abnormal'
      default: return 'bg-gray-300'
    }
  }

  return (
    <div className="patient-card">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <span className="font-bold text-sm">{card.room}</span>
          {card.stripStatus && (
            <div className={`${getStripStatusColor()}`} title={`Strip: ${card.stripStatus}`} />
          )}
        </div>
        <span className="text-xs text-gray-500">{card.mrn}</span>
      </div>

      {/* Patient name */}
      <h4 className="font-semibold text-gray-900 mb-2">{card.displayName}</h4>

      {/* Key info */}
      <div className="space-y-1 text-xs text-gray-600">
        {card.gp && (
          <div className="flex items-center">
            <User className="h-3 w-3 mr-1" />
            <span>{card.gp}</span>
            {formatGA() && <span className="ml-1">• {formatGA()}</span>}
          </div>
        )}
        
        {card.dilationCm !== undefined && card.dilationCm !== null && (
          <div className="flex items-center">
            <span className="font-medium">{card.dilationCm}cm</span>
            {formatLastExam() && (
              <span className="ml-1 text-gray-500">@ {formatLastExam()}</span>
            )}
          </div>
        )}

        {card.membranes && (
          <div className="text-xs text-gray-600">{card.membranes}</div>
        )}
      </div>

      {/* Staff */}
      <div className="mt-2 text-xs text-gray-600">
        {card.mrp && <div>MRP: {card.mrp}</div>}
        {card.nurse && <div>RN: {card.nurse}</div>}
      </div>

      {/* GBS status */}
      {card.gbs && (
        <div className="mt-1">
          <span className="badge badge-secondary text-xs">GBS: {card.gbs}</span>
        </div>
      )}

      {/* Flags */}
      {card.flags && card.flags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {card.flags.map((flag, index) => (
            <span key={index} className="badge badge-warning text-xs">
              {flag}
            </span>
          ))}
        </div>
      )}

      {/* Action buttons */}
      <div className="mt-3 flex space-x-1">
        <Link
          to={`/encounter/${card.encounterId}/delivery`}
          className="btn btn-primary btn-sm flex-1 text-xs"
        >
          <FileText className="h-3 w-3 mr-1" />
          Delivery
        </Link>
      </div>
    </div>
  )
}