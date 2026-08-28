import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { createTask, getTask, updateTask } from './api'

function TaskForm() {
  const navigate = useNavigate()
  const { id } = useParams()

  const isEdit = Boolean(id)

  const [form, setForm] = useState({
    title: '',
    description: '',
    status: 'Pending',
    dueDate: ''
  })

  const [loading, setLoading] = useState(false)
  const [pageLoading, setPageLoading] = useState(isEdit)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isEdit) return

    const fetchTask = async () => {
      try {
        setPageLoading(true)

        const response = await getTask(id)

        const task =
          response.data?.task ||
          response.data?.data ||
          response.data

        setForm({
          title: task.title || '',
          description: task.description || '',
          status: task.status || 'Pending',
          dueDate: task.dueDate
            ? new Date(task.dueDate)
                .toISOString()
                .split('T')[0]
            : ''
        })
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'Failed to load task'
        )
      } finally {
        setPageLoading(false)
      }
    }

    fetchTask()
  }, [id, isEdit])

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.title.trim()) {
      setError('Title is required')
      return
    }

    if (form.title.trim().length < 3) {
      setError('Title must be at least 3 characters')
      return
    }

    if (!form.description.trim()) {
      setError('Description is required')
      return
    }

    if (!form.dueDate) {
      setError('Due date is required')
      return
    }

    try {
      setLoading(true)

      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        status: form.status,
        dueDate: form.dueDate
      }

      if (isEdit) {
        await updateTask(id, payload)
      } else {
        await createTask(payload)
      }

      navigate('/dashboard', {
        state: {
          success: isEdit
            ? 'Task updated successfully'
            : 'Task created successfully'
        }
      })
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Failed to ${isEdit ? 'update' : 'create'} task`
      )
    } finally {
      setLoading(false)
    }
  }

  if (pageLoading) {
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

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-5">
          <Link
            to="/dashboard"
            className="text-blue-600 text-sm hover:underline"
          >
            ← Back to Dashboard
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6 sm:p-8">
          <h1 className="text-2xl font-bold text-gray-900">
            {isEdit ? 'Edit Task' : 'Create Task'}
          </h1>

          <p className="text-gray-500 mt-1 mb-6">
            {isEdit
              ? 'Update your task details'
              : 'Add a new task'}
          </p>

          {error && (
            <div className="mb-5 rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title *
              </label>

              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter task title"
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description *
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={5}
                placeholder="Enter task description"
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>

                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Pending">
                    Pending
                  </option>

                  <option value="In Progress">
                    In Progress
                  </option>

                  <option value="Completed">
                    Completed
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Due Date *
                </label>

                <input
                  type="date"
                  name="dueDate"
                  value={form.dueDate}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-3">
              <Link
                to="/dashboard"
                className="px-5 py-2.5 border border-gray-300 rounded-lg text-center text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
              >
                {loading
                  ? isEdit
                    ? 'Updating...'
                    : 'Creating...'
                  : isEdit
                  ? 'Update Task'
                  : 'Create Task'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default TaskForm
