import {useRef, useState} from 'react'
import {X} from 'lucide-react'
import type {Reservation} from '@/types/reservation'
import {Button} from '@/components/ui/button'
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog'

interface CancelReservationDialogProps {
    reservation: Reservation
    onConfirm: (id: string) => Promise<string | null>
    onClose: () => void
}

export default function CancelReservationDialog({reservation, onConfirm, onClose}: CancelReservationDialogProps) {
    const [error, setError] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const submittingRef = useRef(false)

    const date = new Date(`${reservation.date}T${reservation.time}`).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
    })

    async function handleConfirm() {
        if (submittingRef.current) return

        setError('')
        submittingRef.current = true
        setIsSubmitting(true)

        try {
            const cancelError = await onConfirm(reservation.id)

            if (cancelError) {
                setError(cancelError)
            }
        } catch {
            setError('Could not cancel the reservation. Please try again.')
        } finally {
            submittingRef.current = false
            setIsSubmitting(false)
        }
    }

    return (
        <Dialog
            open
            onOpenChange={open => {
                if (!open && !submittingRef.current) {
                    onClose()
                }
            }}
        >
            <DialogContent showCloseButton={false} className="rounded-2xl p-7 sm:max-w-md">
                <div className="flex items-center justify-between gap-3">
                    <DialogTitle className="text-2xl font-bold tracking-tight">
                        Cancel reservation?
                    </DialogTitle>

                    <DialogClose
                        render={
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                disabled={isSubmitting}
                                aria-label="Close dialog"
                                className="text-stone-600"
                            />
                        }
                    >
                        <X className="size-4" />
                    </DialogClose>
                </div>

                <DialogDescription className="mt-3 text-stone-600">
                    {date} at {reservation.time} · {reservation.guests} guests.
                    This booking will be removed from your reservations.
                </DialogDescription>

                {error && (
                    <p role="alert" className="text-sm text-red-700">
                        {error}
                    </p>
                )}

                <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <Button
                        type="button"
                        variant="outline"
                        disabled={isSubmitting}
                        onClick={() => {
                            if (!submittingRef.current) {
                                onClose()
                            }
                        }}
                        className="h-auto px-4 py-3"
                    >
                        Keep booking
                    </Button>

                    <Button
                        type="button"
                        onClick={handleConfirm}
                        disabled={isSubmitting}
                        className="h-auto bg-red-50 px-4 py-3 text-red-700 hover:bg-red-100"
                    >
                        {isSubmitting ? 'Cancelling…' : 'Cancel reservation'}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
