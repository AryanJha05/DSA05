import { useState } from 'react'
import { Link } from 'react-router-dom'
import { UserRound, Plus, Download, Trash2 } from 'lucide-react'
import { Page } from '../components/ui'
import { day, download, editProfile, parseVault, recoveryCopy, restoreAll, useStore } from '../store'
export default function Profiles() {
  const { current, warning } = useStore(),
    [value, setValue] = useState(''),
    [status, setStatus] = useState('')
  const active = current.profiles.find((x) => x.id === current.active)!
  function act(type: Parameters<typeof editProfile>[0], text = '') {
    try {
      if (
        type === 'delete' &&
        !confirm(
          'Permanently delete ' +
            active.name +
            ' and all their progress, drafts and AI conversations from this browser?',
        )
      )
        return
      const ok = editProfile(type, text)
      if (ok) {
        setValue('')
        if (type === 'delete') {
          try {
            localStorage.removeItem('dsa05.ai.v1.' + active.id)
          } catch {
            setStatus('Profile removed, but browser storage did not allow clearing its AI history.')
            return
          }
        }
      }
      setStatus(ok ? 'Saved locally.' : 'Change was not saved. Export your work before reloading.')
    } catch (e) {
      setStatus((e as Error).message)
    }
  }
  return (
    <Page
      title="Local profiles"
      sub="Each learner has separate progress, notes, drafts and preferences. Anyone using this browser can switch profiles. There is no password or cross-device sync."
    >
      <div className="grid2">
        <section className="card pad stack">
          <h2>Choose a learner</h2>
          {current.profiles.map((p) => (
            <button key={p.id} aria-pressed={active.id === p.id} onClick={() => act('switch', p.id)}>
              <UserRound />
              {p.name}
              {p.id === 'guest' ? ' · default' : ''}
            </button>
          ))}
          <label className="stack">
            Profile name
            <input
              maxLength={40}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              autoComplete="off"
              placeholder="Enter a new name"
            />
          </label>
          <div className="row wrap">
            <button className="primary" onClick={() => act('create', value)}>
              <Plus />
              Create profile
            </button>
            <button onClick={() => act('rename', value)}>Rename current</button>
            {active.id !== 'guest' && (
              <button onClick={() => act('delete')}>
                <Trash2 />
                Delete current
              </button>
            )}
          </div>
        </section>
        <section className="card pad stack">
          <h2>Backups</h2>
          <p>
            Use{' '}
            <Link className="btn" to="/settings">
              Settings
            </Link>{' '}
            for just {active.name}. A single-profile export is compatible with version 1. Import replaces
            the selected profile’s records after confirmation.
          </p>
          <p>
            Each domain has separate browser storage. Export JSON from the old address in the original
            browser, create or select a profile here, then import it in Settings.
          </p>
          <button onClick={() => download('dsa05-all-' + day() + '.json', JSON.stringify(current))}>
            <Download />
            Export all profiles
          </button>
          <label className="stack">
            Import all profiles
            <input
              type="file"
              accept=".json"
              onChange={async (e) => {
                const file = e.target.files?.[0]
                e.target.value = ''
                if (!file) return
                try {
                  if (file.size > 16800000) throw Error()
                  const backup = parseVault(await file.text())
                  if (useStore.getState().current !== current) {
                    setStatus('Profiles changed. Choose the backup again.')
                    return
                  }
                  if (
                    confirm(
                      'Replace ALL current profiles and drafts with ' +
                        backup.profiles.length +
                        ' backup profiles? Export first if you need to keep current records.',
                    )
                  )
                    setStatus(
                      restoreAll(backup) ? 'All profiles restored.' : 'No replacement was saved.',
                    )
                } catch {
                  setStatus('Invalid archive. Current profiles are unchanged.')
                }
              }}
            />
          </label>
          {warning && (
            <button
              onClick={() => {
                const raw = recoveryCopy()
                if (raw) download('dsa05-storage-recovery.json', raw)
                else setStatus('Browser storage is unavailable. Export the open profiles instead.')
              }}
            >
              Download raw storage for recovery
            </button>
          )}
          <small>
            Archives contain private notes and drafts. Store them somewhere safe. Backups are never
            uploaded.
          </small>
        </section>
      </div>
      <p role="status">{status}</p>
    </Page>
  )
}
