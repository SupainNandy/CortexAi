import React, { useState } from 'react'
import { signInWithPopup, signOut } from 'firebase/auth'
import { useDispatch, useSelector } from 'react-redux'
import { auth, googleProvider } from '../../utils/firebase'
import api from '../../utils/axios'
import { setUserdata } from '../redux/user.slice'

const Home = () => {
  const userData = useSelector((state) => state.user.userData)
  const dispatch = useDispatch()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [dark, setDark] = useState(true)

  const handleGoogleLogin = async () => {
    setLoading(true)
    setError('')
    try {
      const result = await signInWithPopup(auth, googleProvider)
      const token = await result.user.getIdToken()
      const { data } = await api.post('/api/auth/login', { token })
      dispatch(setUserdata(data))
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Google sign-in failed')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await signOut(auth)
    dispatch(setUserdata(null))
  }

  return (
    <div
      className={`min-h-screen w-full flex flex-col transition-colors duration-200 ${
        dark ? 'bg-neutral-950 text-white' : 'bg-neutral-50 text-neutral-900'
      }`}
    >
      {/* Top bar */}
      <header
        className={`flex w-full items-center justify-between border-b px-6 py-4 sm:px-10 ${
          dark ? 'border-neutral-900' : 'border-neutral-200'
        }`}
      >
        <span className="text-lg font-semibold tracking-tight">CortexAi</span>

        <div className="flex items-center gap-3">
          {userData && (
            <div className="flex items-center gap-2.5">
              {userData.avtar ? (
                <img
                  src={userData.avtar}
                  alt={userData.name || 'User avatar'}
                  className="h-8 w-8 rounded-full object-cover"
                />
              ) : (
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium ${
                    dark ? 'bg-neutral-800 text-white' : 'bg-neutral-200 text-neutral-800'
                  }`}
                >
                  {(userData.name || userData.email || 'U')[0].toUpperCase()}
                </div>
              )}
              <span className="hidden text-sm font-medium sm:inline">{userData.name}</span>
              <button
                onClick={handleLogout}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                  dark
                    ? 'border-neutral-800 bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                Sign out
              </button>
            </div>
          )}

          <button
            onClick={() => setDark((prev) => !prev)}
            aria-label="Toggle theme"
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
              dark
                ? 'border-neutral-800 bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
                : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
            }`}
          >
            {dark ? 'Light' : 'Dark'}
          </button>
        </div>
      </header>

      {/* Main content */}
      {!userData ? (
        <main className="flex flex-1 items-center justify-center px-4">
          <div className="w-full max-w-sm space-y-6 text-center">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Sign in to CortexAi</h1>
              <p
                className={`mt-1.5 text-sm ${
                  dark ? 'text-neutral-400' : 'text-neutral-500'
                }`}
              >
                Use your Google account to continue
              </p>
            </div>

            {error && (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-500">
                {error}
              </div>
            )}

            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className={`flex w-full items-center justify-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer ${
                dark
                  ? 'border-neutral-800 bg-white text-neutral-900 hover:bg-neutral-200'
                  : 'border-neutral-200 bg-white text-neutral-900 shadow-sm hover:bg-neutral-100'
              }`}
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              {loading ? 'Signing in...' : 'Continue with Google'}
            </button>
          </div>
        </main>
      ) : (
        <main className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <h1 className="text-3xl font-semibold tracking-tight">
            Welcome, {userData.name || 'User'}
          </h1>
          <p
            className={`mt-2 text-sm ${
              dark ? 'text-neutral-400' : 'text-neutral-500'
            }`}
          >
            {userData.email}
          </p>
        </main>
      )}
    </div>
  )
}

export default Home
