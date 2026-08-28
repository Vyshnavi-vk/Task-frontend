import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { deleteTask, getTasks, updateTask } from './api'

function Dashboard() {
  const navigate = useNavigate()

  const [tasks, setTasks] = useState([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const fetchTasks = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await getTasks()

      const data = response.data

      const taskList =
        Array.isArray(data)
          ? data
          : data.tasks ||
            data.data ||
            data.data?.tasks ||
            []

      setTasks(taskList)
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to load tasks'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTasks()
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this task?'
    )

    if (!confirmed) return

    try {
      await deleteTask(id)

      setTasks((prev) =>
        prev.filter((task) => task._id !== id && task.id !== id)
      )

      setSuccess('Task deleted successfully')

      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to delete task'
      )
    }
  }

  const handleComplete = async (task) => {
    const id = task._id || task.id

    try {
      const response = await updateTask(id, {
        ...task,
        status: 'Completed'
      })

      const updatedTask =
        response.data?.task ||
        response.data?.data ||
        response.data

      setTasks((prev) =>
        prev.map((item) => {
          const itemId = item._id || item.id

          return itemId === id
            ? updatedTask && updatedTask._id
              ? updatedTask
              : { ...item, status: 'Completed' }
            : item
        })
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

  const filteredTasks = tasks.filter((task) => {
    const title = task.title || ''

    const matchesSearch = title
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesStatus =
      !status || task.status === status

    return matchesSearch && matchesStatus
  })

  const getStatusClass = (taskStatus) => {
    if (taskStatus === 'Completed') {
      return 'bg-green-100 text-green-700'
    }

    if (taskStatus === 'In Progress') {
      return 'bg-yellow-100 text-yellow-700'
    }

    return 'bg-gray-100 text-gray-700'
  }

  const formatDate = (date) => {
    if (!date) return '-'

    return new Date(date).toLocaleDateString()
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Task Management
            </h1>

            <p className="text-sm text-gray-500">
              Manage your tasks
            </p>
          </div>

          <div className="flex gap-2">
            <Link
              to="/tasks/create"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm font-medium"
            >
              + Create Task
            </Link>

            <button
              onClick={handleLogout}
              className="border border-gray-300 bg-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {success && (
          <div className="mb-5 rounded-lg bg-green-50 border border-green-200 text-green-700 px-4 py-3">
            {success}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3">
            {error}
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm border p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Search by title
              </label>

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks..."
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="bg-white rounded-xl border p-10 text-center">
            <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4" />

            <p className="text-gray-500">
              Loading tasks...
            </p>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="bg-white rounded-xl border p-10 text-center">
            <h3 className="text-lg font-semibold text-gray-800">
              No tasks found
            </h3>

            <p className="text-gray-500 mt-2">
              {search || status
                ? 'Try changing your search or filter.'
                : 'Create your first task to get started.'}
            </p>

            {!search && !status && (
              <Link
                to="/tasks/create"
                className="inline-block mt-5 bg-blue-600 text-white px-5 py-2.5 rounded-lg"
              >
                Create Task
              </Link>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700">
                      Title
                    </th>

                    <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700">
                      Status
                    </th>

                    <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700">
                      Due Date
                    </th>

                    <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700">
                      Created At
                    </th>

                    <th className="text-right px-6 py-4 text-sm font-semibold text-gray-700">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {filteredTasks.map((task) => {
                    const id = task._id || task.id

                    return (
                      <tr key={id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <Link
                            to={`/tasks/${id}`}
                            className="font-medium text-gray-900 hover:text-blue-600"
                          >
                            {task.title}
                          </Link>

                          <p className="text-sm text-gray-500 truncate max-w-xs">
                            {task.description || 'No description'}
                          </p>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getStatusClass(
                              task.status
                            )}`}
                          >
                            {task.status}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-sm text-gray-600">
                          {formatDate(task.dueDate)}
                        </td>

                        <td className="px-6 py-4 text-sm text-gray-600">
                          {formatDate(task.createdAt)}
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-2">
                            {task.status !== 'Completed' && (
                              <button
                                onClick={() => handleComplete(task)}
                                className="text-green-600 hover:text-green-800 text-sm font-medium"
                              >
                                Complete
                              </button>
                            )}

                            <Link
                              to={`/tasks/${id}/edit`}
                              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                            >
                              Edit
                            </Link>

                            <button
                              onClick={() => handleDelete(id)}
                              className="text-red-600 hover:text-red-800 text-sm font-medium"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <div className="md:hidden divide-y">
              {filteredTasks.map((task) => {
                const id = task._id || task.id

                return (
                  <div key={id} className="p-4">
                    <div className="flex justify-between gap-3">
                      <Link
                        to={`/tasks/${id}`}
                        className="font-semibold text-gray-900"
                      >
                        {task.title}
                      </Link>

                      <span
                        className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-medium ${getStatusClass(
                          task.status
                        )}`}
                      >
                        {task.status}
                      </span>
                    </div>

                    <p className="text-sm text-gray-500 mt-2">
                      {task.description || 'No description'}
                    </p>

                    <div className="text-xs text-gray-500 mt-3 space-y-1">
                      <p>
                        Due: {formatDate(task.dueDate)}
                      </p>

                      <p>
                        Created: {formatDate(task.createdAt)}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-3 mt-4">
                      <Link
                        to={`/tasks/${id}`}
                        className="text-gray-700 text-sm font-medium"
                      >
                        View
                      </Link>

                      {task.status !== 'Completed' && (
                        <button
                          onClick={() => handleComplete(task)}
                          className="text-green-600 text-sm font-medium"
                        >
                          Complete
                        </button>
                      )}

                      <Link
                        to={`/tasks/${id}/edit`}
                        className="text-blue-600 text-sm font-medium"
                      >
                        Edit
                      </Link>

                      <button
                        onClick={() => handleDelete(id)}
                        className="text-red-600 text-sm font-medium"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default Dashboard
