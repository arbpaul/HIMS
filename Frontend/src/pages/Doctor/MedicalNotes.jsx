import React, { useContext, useEffect, useState } from 'react'
import { DoctorContext } from '../../context/DoctorContext'
import { useParams } from 'react-router-dom'
import { toast } from 'react-toastify'

const MedicalNotes = () => {
  const { dToken, doctorId, backendUrl } = useContext(DoctorContext)
  const { patientId } = useParams() // Get from URL params
  
  const [notes, setNotes] = useState([])
  const [newNote, setNewNote] = useState('')
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const [patientInfo, setPatientInfo] = useState(null)

  // Debug patientId
  console.log('=== MEDICAL NOTES DEBUG ===')
  console.log('patientId from useParams:', patientId)
  console.log('typeof patientId:', typeof patientId)
  console.log('patientId truthy check:', !!patientId)

  // Add new medical note
  const handleAddNote = async () => {
    if (!newNote.trim()) {
      toast.error('Please enter a note')
      return
    }

    // Additional validation for patientId
    if (!patientId) {
      toast.error('Patient ID is missing from URL. Please check the URL.')
      console.error('URL params:', useParams())
      return
    }

    if (!dToken || !doctorId) {
      toast.error('Authentication required')
      return
    }

    try {
      setAdding(true)
      
      const requestBody = {
        docId: parseInt(doctorId),
        patientId: parseInt(patientId), // Ensure it's converted to integer
        noteText: newNote.trim()
      }

      console.log('=== ADD NOTE REQUEST ===')
      console.log('Request body:', requestBody)
      console.log('patientId value:', patientId)
      console.log('patientId parsed:', parseInt(patientId))

      const response = await fetch(`${backendUrl}/api/doctor/add-medical-note`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          dtoken: dToken
        },
        body: JSON.stringify(requestBody)
      })

      const data = await response.json()
      console.log('Add note response:', data)

      if (data.success) {
        const newNoteObj = {
          id: Date.now(),
          note_text: newNote.trim(),
          created_at: new Date().toISOString(),
          doctor_name: 'You'
        }
        
        setNotes(prev => [newNoteObj, ...prev])
        setNewNote('')
        toast.success('Medical note added successfully')
      } else {
        toast.error(data.message || 'Failed to add medical note')
      }
    } catch (error) {
      console.error('Error adding medical note:', error)
      toast.error('Error adding medical note: ' + error.message)
    } finally {
      setAdding(false)
    }
  }

  // Fetch patient notes
  useEffect(() => {
    let isMounted = true

    const fetchPatientNotes = async () => {
      // Check if we have all required data
      if (!dToken || !doctorId) {
        console.log('Missing auth data:', { dToken: !!dToken, doctorId })
        setLoading(false)
        return
      }

      if (!patientId) {
        console.error('No patientId available from URL params')
        toast.error('Patient ID missing from URL')
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        
        console.log('Fetching notes for patient:', patientId)
        
        const response = await fetch(`${backendUrl}/api/doctor/patient-notes`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            dtoken: dToken
          },
          body: JSON.stringify({ 
            docId: parseInt(doctorId),
            patientId: parseInt(patientId)
          })
        })

        const data = await response.json()

        if (isMounted) {
          if (data.success) {
            setNotes(data.notes || [])
            setPatientInfo(data.patient || null)
          } else {
            toast.error(data.message || 'Failed to fetch medical notes')
          }
          setLoading(false)
        }
      } catch (error) {
        if (isMounted) {
          console.error('Error fetching medical notes:', error)
          toast.error('Error fetching medical notes')
          setLoading(false)
        }
      }
    }

    fetchPatientNotes()

    return () => {
      isMounted = false
    }
  }, [dToken, doctorId, patientId, backendUrl])

  // Show error if patientId is missing
  if (!patientId) {
    return (
      <div className="m-5">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <h2 className="text-red-800 text-lg font-semibold mb-2">Invalid URL</h2>
          <p className="text-red-600 mb-4">Patient ID is missing from the URL</p>
          <p className="text-sm text-gray-600">
            Expected URL format: /medical-notes/[patientId]
          </p>
        </div>
      </div>
    )
  }

  // Rest of your component remains the same...
  if (loading) {
    return (
      <div className="m-5">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="m-5 w-full max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">Medical Notes</h1>
          {patientInfo && (
            <p className="text-gray-600 mt-1">
              Patient: <span className="font-medium">{patientInfo.name}</span>
              {patientInfo.age && <span className="ml-2">• Age: {patientInfo.age}</span>}
            </p>
          )}
          <p className="text-xs text-gray-400">Patient ID: {patientId}</p>
        </div>
      </div>

      {/* Add New Note */}
      <div className="bg-white p-6 rounded-lg shadow border">
        <h2 className="text-lg font-medium text-gray-800 mb-4">Add New Medical Note</h2>
        
        <textarea
          rows="4"
          className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-vertical"
          placeholder="Enter medical note details, observations, treatment plans, etc..."
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          disabled={adding}
        />
        
        <div className="flex justify-end mt-4">
          <button
            onClick={handleAddNote}
            disabled={adding || !newNote.trim()}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center"
          >
            {adding ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Adding...
              </>
            ) : (
              'Add Note'
            )}
          </button>
        </div>
      </div>

      {/* Medical Notes List */}
      {notes.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <div className="text-gray-400 text-6xl mb-4">📝</div>
          <p className="text-gray-500 text-lg">No medical notes found</p>
          <p className="text-gray-400 text-sm mt-2">
            Add the first medical note for this patient above
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {notes.map((note) => (
            <div key={note.id} className="bg-white p-6 rounded-lg shadow border">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                    <span className="text-indigo-600 text-sm font-medium">Dr</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{note.doctor_name || 'Doctor'}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(note.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="prose prose-sm max-w-none">
                <p className="text-gray-700 whitespace-pre-line leading-relaxed">
                  {note.note_text}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default MedicalNotes
