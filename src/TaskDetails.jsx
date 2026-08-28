import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { deleteTask, getTask, updateTask } from './api'

function TaskDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [task, setTask] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const fetchTask = async () => {
    try {
      setLoading(true)

      const response = await getTask(id)

      const data =
        response.data?.task ||
        response.data?.data ||
        response.data

      setTask(data)
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to load task'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTask()
  }, [id])

  const handleComplete = async () => {
    try {
      const response = await updateTask(id, {
        ...task,
        status: 'Completed'
      })

      const updatedTask =
        response.data?.task ||
        response.data?.data ||
        response.data

      setTask(
        updatedTask?._id
          ? updatedTask
          : {
              ...task,
              status: 'Completed'
            }
      )

      setSuccess('Task marked as completed')

      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to update task'
      )
    }
  }

  const handleDelete = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this task?'
    )

    if (!confirmed) return

    try {
      await deleteTask(id)

      navigate('/dashboard', {
        state: {
          success: 'Task deleted successfully'
        }
      })
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to delete task'
      )
    }
  }

  const formatDate = (date) => {
    if (!date) return '-'

    return new Date(date).toLocaleString()
  }

  const getStatusClass = (status) => {
    if (status === 'Completed') {
      return 'bg-green-100 text-green-700'
    }

    if (status === 'In Progress') {
      return 'bg-yellow-100 text-yellow-700'
    }

    return 'bg-gray-100 text-gray-700'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-3" />

          <p className="text-gray-500">
            Loading task...
          </p>
        </div>
      </div>
    )
  }

  if (error && !task) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
        <div className="bg-white rounded-xl border p-8 text-center max-w-md w-full">
          <p className="text-red-600 mb-5">
            {error}
          </p>

          <Link
            to="/dashboard"
            className="bg-blue-600 text-white px-5 py-2.5 rounded-lg"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="mb-5">
          <Link
            to="/dashboard"
            className="text-blue-600 text-sm hover:underline"
          >
            ← Back to Dashboard
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <div className="p-6 sm:p-8 border-b">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                  {task?.title}
                </h1>

                <p className="text-gray-500 mt-2">
                  Task Details
                </p>
              </div>

              <span
                className={`self-start px-3 py-1.5 rounded-full text-sm font-medium ${getStatusClass(
                  task?.status
                )}`}
              >
                {task?.status}
              </span>
            </div>
          </div>

          {success && (
            <div className="mx-6 mt-6 rounded-lg bg-green-50 border border-green-200 text-green-700 px-4 py-3">
              {success}
            </div>
          )}

          {error && task && (
            <div className="mx-6 mt-6 rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3">
              {error}
            </div>
          )}

          <div className="p-6 sm:p-8 space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase">
                Description
              </h3>

              <p className="text-gray-800 mt-2 whitespace-pre-wrap">
                {task?.description || 'No description'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-semibold text-gray-500">
                  Due Date
                </h3>

                <p className="mt-1 text-gray-800">
                  {formatDate(task?.dueDate)}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-500">
                  Created At
                </h3>

                <p className="mt-1 text-gray-800">
                  {formatDate(task?.createdAt)}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-500">
                  Updated At
                </h3>

                <p className="mt-1 text-gray-800">
                  {formatDate(task?.updatedAt)}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-500">
                  Owner
                </h3>

                <p className="mt-1 text-gray-800">
                  {task?.user?.name ||
                    task?.user?.email ||
                    task?.owner?.name ||
                    task?.owner?.email ||
                    task?.userId ||
                    task?.owner ||
                    '-'}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
              {task?.status !== 'Completed' && (
                <button
                  onClick={handleComplete}
                  className="px-5 py-2.5 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700"
                >
                  Mark as Completed
                </button>
              )}

              <Link
                to={`/tasks/${id}/edit`}
                className="px-5 py-2.5 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 text-center"
              >
                Edit Task
              </Link>

              <button
                onClick={handleDelete}
                className="px-5 py-2.5 rounded-lg bg-red-600 text-white font-medium hover:bg-red-700"
              >
                Delete Task
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TaskDetails
