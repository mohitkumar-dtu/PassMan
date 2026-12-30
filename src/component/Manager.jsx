import { useState, useEffect, useCallback } from 'react'
import { ToastContainer, toast, Bounce } from 'react-toastify';

// If VITE_API_URL is set at build time, entries go to the MongoDB backend.
// Otherwise the app runs in demo mode: entries stay in this browser's
// localStorage only and nothing is sent to a server.
const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
const IS_DEMO = !API_URL
const DEMO_STORAGE_KEY = 'passman-demo-passwords'

const toastOptions = {
    position: 'bottom-right',
    autoClose: 2000,
    hideProgressBar: false,
    closeOnClick: false,
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
    theme: 'light',
    transition: Bounce,
}

const entryId = (entry) => entry._id || entry.id

const makeDemoId = () =>
    globalThis.crypto?.randomUUID
        ? globalThis.crypto.randomUUID()
        : `demo-${Date.now()}-${Math.random().toString(36).slice(2)}`

function loadDemoEntries() {
    try {
        const parsed = JSON.parse(localStorage.getItem(DEMO_STORAGE_KEY) || '[]')
        if (!Array.isArray(parsed)) return []
        return parsed.filter(
            (entry) => entry && entry.site && entry.username && entry.password,
        )
    } catch {
        return []
    }
}

function saveDemoEntries(entries) {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(entries))
}

async function apiRequest(path, options = {}) {
    const response = await fetch(`${API_URL}${path}`, {
        headers: { 'Content-Type': 'application/json' },
        ...options,
    })
    const data = await response.json().catch(() => null)
    if (!response.ok) {
        throw new Error(data?.error || `Request failed (${response.status})`)
    }
    return data
}

const Manager = () => {
    const [visible, setVisible] = useState(false)
    const [form, setForm] = useState({ site: '', username: '', password: '' })
    const [passwordArray, setPasswordArray] = useState([])
    const [editingId, setEditingId] = useState(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [shownIds, setShownIds] = useState({})

    const getPasswords = useCallback(async () => {
        setLoading(true)
        setError('')
        try {
            if (IS_DEMO) {
                setPasswordArray(loadDemoEntries())
            } else {
                const passwords = await apiRequest('/')
                setPasswordArray(Array.isArray(passwords) ? passwords : [])
            }
        } catch (err) {
            setError(
                `Could not load passwords from the backend (${err.message}). ` +
                    'Check that the backend is running and VITE_API_URL is correct.',
            )
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        getPasswords()
    }, [getPasswords])

    const resetForm = () => {
        setForm({ site: '', username: '', password: '' })
        setEditingId(null)
    }

    const handleEdit = (entry) => {
        setForm({
            site: entry.site,
            username: entry.username,
            password: entry.password,
        })
        setEditingId(entryId(entry))
        toast('Edit your password, then press Update', toastOptions)
    }

    const handleDelete = async (entry) => {
        const id = entryId(entry)
        try {
            if (IS_DEMO) {
                const next = passwordArray.filter((item) => entryId(item) !== id)
                saveDemoEntries(next)
                setPasswordArray(next)
            } else {
                await apiRequest(`/${encodeURIComponent(id)}`, { method: 'DELETE' })
                setPasswordArray((prev) =>
                    prev.filter((item) => entryId(item) !== id),
                )
            }
            if (editingId === id) resetForm()
            toast('Password Deleted!', toastOptions)
        } catch (err) {
            toast(`Delete failed: ${err.message}`, toastOptions)
        }
    }

    const showPass = () => {
        setVisible((prev) => !prev)
    }

    const toggleShown = (id) => {
        setShownIds((prev) => ({ ...prev, [id]: !prev[id] }))
    }

    const copyText = async (text, label) => {
        try {
            await navigator.clipboard.writeText(text)
            toast(`${label} copied!`, toastOptions)
        } catch {
            toast('Copy failed — your browser blocked clipboard access.', toastOptions)
        }
    }

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    const savePass = async () => {
        const entry = {
            site: form.site.trim(),
            username: form.username.trim(),
            password: form.password,
        }
        if (!entry.site || !entry.username || !entry.password) {
            toast('All fields are required!', toastOptions)
            return
        }

        setSaving(true)
        try {
            if (editingId) {
                if (IS_DEMO) {
                    const next = passwordArray.map((item) =>
                        entryId(item) === editingId ? { ...item, ...entry } : item,
                    )
                    saveDemoEntries(next)
                    setPasswordArray(next)
                } else {
                    const updated = await apiRequest(
                        `/${encodeURIComponent(editingId)}`,
                        { method: 'PUT', body: JSON.stringify(entry) },
                    )
                    setPasswordArray((prev) =>
                        prev.map((item) =>
                            entryId(item) === editingId ? updated : item,
                        ),
                    )
                }
                toast('Password Updated!', toastOptions)
            } else if (IS_DEMO) {
                const next = [...passwordArray, { id: makeDemoId(), ...entry }]
                saveDemoEntries(next)
                setPasswordArray(next)
                toast('Password Saved!', toastOptions)
            } else {
                const created = await apiRequest('/', {
                    method: 'POST',
                    body: JSON.stringify(entry),
                })
                setPasswordArray((prev) => [...prev, created])
                toast('Password Saved!', toastOptions)
            }
            resetForm()
        } catch (err) {
            toast(`Save failed: ${err.message}`, toastOptions)
        } finally {
            setSaving(false)
        }
    }

    return (
        <>
            <ToastContainer
                position="bottom-right"
                autoClose={2000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick={false}
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="light"
                transition={Bounce}
            />

            <div className="fixed inset-0 -z-10 h-full w-full bg-white [background:radial-gradient(125%_125%_at_50%_10%,#fff_40%,#63e_100%)]"></div>
            <div className="mx-auto max-w-6xl px-4 sm:px-8 md:px-16 py-8 text-center">

                <h1 className="text-4xl md:text-4xl flex justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="black" className="w-10 h-10 text-white" viewBox="0 0 32 32" xmlSpace="preserve"><path d="M25 19a6 6 0 1 0 0 12 6 6 0 0 0 0-12zm3.052 5.332-2.75 2.75a1 1 0 0 1-1.413 0l-1.251-1.25a1 1 0 1 1 1.414-1.415l.544.544 2.042-2.043a1 1 0 1 1 1.414 1.414z" /><path d="M25 32c-3.86 0-7-3.14-7-7s3.14-7 7-7 7 3.14 7 7-3.14 7-7 7zm0-12c-2.757 0-5 2.243-5 5s2.243 5 5 5 5-2.243 5-5-2.243-5-5-5zM12 14c-3.86 0-7-3.14-7-7s3.14-7 7-7 7 3.14 7 7-3.14 7-7 7zm0-12C9.243 2 7 4.243 7 7s2.243 5 5 5 5-2.243 5-5-2.243-5-5-5z" /><path d="M17.854 32H4.058A4.062 4.062 0 0 1 0 27.942c0-6.616 5.383-12 12-12 2.268 0 4.477.638 6.388 1.843a1 1 0 1 1-1.067 1.691A9.96 9.96 0 0 0 12 17.942c-5.514 0-10 4.486-10 10A2.06 2.06 0 0 0 4.058 30h13.796a1 1 0 0 1 0 2z" /></svg>
                    PASSMAN
                </h1>
                <p className="text-violet-800 font-bold pb-6 md:pb-2">Your own Password Manager</p>

                {IS_DEMO ? (
                    <div className="mb-6 rounded-lg border border-amber-500 bg-amber-100 px-4 py-3 text-left text-sm text-amber-900">
                        <strong>Demo mode:</strong> entries are saved only in this
                        browser&apos;s localStorage — nothing is sent to a server, and
                        they disappear if you clear site data. There is no login or
                        encryption yet, so <strong>do not enter real passwords</strong>.
                    </div>
                ) : (
                    <div className="mb-6 rounded-lg border border-amber-500 bg-amber-100 px-4 py-3 text-left text-sm text-amber-900">
                        Connected to the PassMan backend API. This project has no
                        login or encryption yet, so{' '}
                        <strong>do not store real passwords</strong> on a public
                        deployment.
                    </div>
                )}

                <div className="text-black flex flex-col py-4 gap-8 items-center">
                    <input onChange={handleChange} placeholder="Enter Website URL" className="rounded-full border-2 text-black py-1 px-3 border-violet-800 w-full" type="text" name="site" id="site" value={form.site} />
                    <div className="flex flex-col md:flex-row w-full justify-between gap-8">
                        <input onChange={handleChange} placeholder="Enter Username" className="rounded-full border-2 text-black py-1 px-3 border-violet-800 w-full" type="text" name="username" id="username" value={form.username} />

                        <div className="relative flex w-full">
                            <input onChange={handleChange} placeholder="Enter Password" className="rounded-full border-2 text-black py-1 px-3 border-violet-800 w-full" type={visible ? 'text' : 'password'} name="password" id="password" value={form.password} />

                            <span onClick={showPass} className="absolute right-0 top-1.5 px-2 cursor-pointer">
                                {visible ? <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#000000"><path d="M650-445 549-546q2-11-7.5-22t-23.5-9l-93-93q14-5 28-7.5t27-2.5q75 0 127.5 52.5T660-500q0 11-2.5 27t-7.5 28Zm154 154-78-78q31-27 56-58t48-73q-52-100-143.5-160T480-720q-29 0-51.5 3t-42.5 8l-88-88q41-17 88-25.5t94-8.5q157 0 283.5 88.5T951-500q-23 61-62.5 115.5T804-291ZM780-44 630-193q-33 12-70.5 18t-79.5 6q-158 0-284.5-89.5T9-500q20-51 53-100t72-89L28-795l67-67 751 752-66 66ZM213-613q-27 28-45.5 53T131-500q50 101 142 160.5T480-280q11 0 25.5-1t34.5-4l-36-38q-6 2-12 2.5t-12 .5q-75 0-127.5-52.5T300-500v-11.5q0-6.5 1-12.5l-88-89Zm343 74Zm-180 90Z" /></svg> : <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#000000"><path d="M480-320q75 0 127.5-52.5T660-500q0-75-52.5-127.5T480-680q-75 0-127.5 52.5T300-500q0 75 52.5 127.5T480-320Zm.18-93q-36.18 0-61.68-25.32-25.5-25.33-25.5-61.5 0-36.18 25.32-61.68 25.33-25.5 61.5-25.5 36.18 0 61.68 25.32 25.5 25.33 25.5 61.5 0 36.18-25.32 61.68-25.33 25.5-61.5 25.5ZM480-169q-158 0-285.5-91.5T9-500q58-148 185.5-239.5T480-831q158 0 285.5 91.5T951-500q-58 148-185.5 239.5T480-169Zm0-331Zm.09 220Q592-280 685.5-340T829-500q-50-100-143.59-160t-205.5-60Q368-720 274.5-660T131-500q50 100 143.59 160t205.5 60Z" /></svg>}
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button onClick={savePass} disabled={saving} className="bg-violet-400 font-semibold flex justify-center items-center w-fit rounded-full px-4 py-2 hover:scale-[1.01] border-violet-800 hover:bg-violet-200 gap-2 hover:border-black border duration-300 transition-all disabled:opacity-60" type="submit">
                            <lord-icon
                                src="https://cdn.lordicon.com/efxgwrkc.json"
                                trigger="loop-on-hover"
                            >
                            </lord-icon>
                            {saving ? 'Saving…' : editingId ? 'Update' : 'Save'}
                        </button>
                        {editingId && (
                            <button onClick={resetForm} className="font-semibold rounded-full px-4 py-2 border border-violet-800 hover:bg-violet-200 duration-300 transition-all" type="button">
                                Cancel edit
                            </button>
                        )}
                    </div>

                    {error && (
                        <div className="w-full rounded-lg border border-red-500 bg-red-100 px-4 py-3 text-left text-sm text-red-900">
                            {error}{' '}
                            <button onClick={getPasswords} className="font-bold underline" type="button">
                                Retry
                            </button>
                        </div>
                    )}

                    {loading ? (
                        <p className="text-violet-800 font-semibold">Loading your passwords…</p>
                    ) : passwordArray.length > 0 ? (
                        <div className="entry w-full flex flex-col gap-1">
                            <h2 className="text-start ml-1 font-bold text-xl">Your Passwords:</h2>

                            <div className="overflow-x-auto border border-gray-300 rounded-lg bg-white shadow-sm text-left w-full py-2">
                                <table className="table-fixed w-full text-center">
                                    <thead>
                                        <tr>
                                            <th>Site</th>
                                            <th>Username</th>
                                            <th>Password</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {passwordArray.map((entry) => {
                                            const id = entryId(entry)
                                            const shown = Boolean(shownIds[id])
                                            return (
                                                <tr key={id}>
                                                    <td className="break-all px-2 py-1">{entry.site}</td>
                                                    <td className="break-all px-2 py-1">{entry.username}</td>
                                                    <td className="break-all px-2 py-1">
                                                        {shown ? entry.password : '••••••••'}
                                                        <button
                                                            onClick={() => toggleShown(id)}
                                                            className="ml-2 text-xs font-semibold text-violet-800 underline"
                                                            type="button"
                                                        >
                                                            {shown ? 'Hide' : 'Show'}
                                                        </button>
                                                        <button
                                                            onClick={() => copyText(entry.password, 'Password')}
                                                            className="ml-2 text-xs font-semibold text-violet-800 underline"
                                                            type="button"
                                                        >
                                                            Copy
                                                        </button>
                                                    </td>
                                                    <td className="px-2 py-1">
                                                        <span onClick={() => handleEdit(entry)} className="edit transition-all cursor-pointer mx-2" title="Edit">
                                                            <lord-icon
                                                                src="https://cdn.lordicon.com/gwlusjdu.json"
                                                                trigger="loop-on-hover"
                                                                className="w-5 h-5 pt-1 hover:scale-125 transition-all">
                                                            </lord-icon>
                                                        </span>

                                                        <span onClick={() => handleDelete(entry)} className="delete transition-all mx-2 cursor-pointer" title="Delete">
                                                            <lord-icon
                                                                src="https://cdn.lordicon.com/xyfswyxf.json"
                                                                trigger="loop-on-hover" className="w-5 h-5 pt-1 hover:scale-125 transition-all">
                                                            </lord-icon>
                                                        </span>
                                                    </td>
                                                </tr>
                                            )
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : (
                        !error && (
                            <p className="text-violet-800 font-semibold">
                                No passwords saved yet — add your first one above.
                            </p>
                        )
                    )}
                </div>
            </div>
        </>
    )
}

export default Manager
