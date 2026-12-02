import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useI18n } from '@/i18n'
import { checkNewSequenceFile, createSequenceFile, linkNewSequenceFile, newSequenceFolder } from '@/ipc/sequence'
import { Button } from '@/ui/Button'
import { Dialog } from '@/ui/Dialog'
import { FormField, Input } from '@/ui/Field'
import { reportError } from '@/ui/reportError'

/** A new, empty sequence file by name and folder; a file already there can be linked, never replaced. */
export function NewSequenceDialog({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => void }) {
  const { t } = useI18n()
  const [name, setName] = useState('')
  const [folder, setFolder] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!open) return
    setName(t('files.newSequence'))
    void newSequenceFolder(false).then(setFolder)
  }, [open])  // eslint-disable-line react-hooks/exhaustive-deps

  const { data: check } = useQuery({
    queryKey: ['newSequenceFile', folder, name],
    queryFn: () => checkNewSequenceFile(name),
    enabled: open && folder !== null,
    placeholderData: (previous) => previous,
  })
  const file = `${name.trim().replace(/\.json$/i, '')}.json`

  async function run(action: (name: string) => Promise<unknown>) {
    setBusy(true)
    try {
      if (await action(name)) {
        onDone()
        onClose()
      }
    } catch (err) {
      await reportError(t('dialog.sequenceLoadFailed'), err)
    } finally {
      setBusy(false)
    }
  }

  async function changeFolder() {
    const picked = await newSequenceFolder(true)
    if (picked) setFolder(picked)
  }

  const canCreate = check?.state === 'free' && !busy
  const note = !check || check.state === 'free' ? null
    : check.state === 'sequence' ? (check.steps === undefined ? t('newSequence.existsNewer', { name: file }) : t('newSequence.exists', { name: file, count: check.steps }))
    : check.state === 'invalid' ? t('newSequence.invalid')
    : t(`newSequence.${check.state}`, { name: file })

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t('newSequence.title')}
      closeLabel={t('common.close')}
      dismissable={false}
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="primary" busy={busy} disabled={!canCreate} onClick={() => void run(createSequenceFile)}>{t('newSequence.create')}</Button>
        </>
      }
    >
      <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); if (canCreate) void run(createSequenceFile) }}>
        <FormField label={t('newSequence.name')} htmlFor="new-sequence-name">
          <div className="flex items-center gap-1.5">
            <Input id="new-sequence-name" className="flex-1" autoFocus value={name} invalid={check?.state === 'invalid'} onChange={(e) => setName(e.target.value)} />
            <span className="text-sm text-muted">.json</span>
          </div>
        </FormField>
        <FormField label={t('newSequence.folder')}>
          <div className="flex items-center gap-2">
            <span className="min-w-0 flex-1 truncate text-sm text-fg-2" title={folder ?? ''}>{folder}</span>
            <Button size="sm" onClick={() => void changeFolder()}>{t('newSequence.changeFolder')}</Button>
          </div>
        </FormField>
        {note && (
          <div className="flex items-center gap-2 rounded-md bg-warning-soft px-3 py-2 text-sm text-warning-fg" role="status">
            <span className="min-w-0 flex-1">{note}</span>
            {check?.state === 'sequence' && (
              <Button size="sm" busy={busy} onClick={() => void run(linkNewSequenceFile)}>{t('newSequence.link')}</Button>
            )}
          </div>
        )}
      </form>
    </Dialog>
  )
}
