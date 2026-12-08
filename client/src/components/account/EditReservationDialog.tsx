import { useRef, useState } from 'react'
import { X } from 'lucide-react'

import type { User } from '@/types/user'
import type { Reservation } from '@/types/reservation'
import type { ReservationInput } from '@/services/reservationsService'

import ReservationForm from '@/components/reservations/ReservationForm'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog'

interface EditReservationDialogProps {
    reservation: Reservation
    currentUser: User
    updateReservation: (
        id: string,
        input: ReservationInput,
    ) => Promise<Reservation>
    onClose: () => void
}

export default function EditReservationDialog({
                                                  reservation,
                                                  currentUser,
                                                  updateReservation,
                                                  onClose,
                                              }: EditReservationDialogProps) {
    const [isSubmitting, setIsSubmitting] = useState(false)
    const submittingRef = useRef(false)

    function handleSubmittingChange(value: boolean) {
        submittingRef.current = value
        setIsSubmitting(value)
    }

    function handleClose() {
        if (!submittingRef.current) {
            onClose()
        }
    }

    return (
        <Dialog
            open
            onOpenChange={open => {
                if (!open) handleClose()
            }}
        >
            <DialogContent
                showCloseButton={false}
                className="max-h-[90dvh] overflow-y-auto rounded-2xl p-6 sm:max-w-2xl"
            >
                <div className="flex items-center justify-between gap-3">
                    <DialogTitle className="text-2xl font-bold tracking-tight">
                        Edit reservation
                    </DialogTitle>

                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        disabled={isSubmitting}
                        onClick={handleClose}
                        aria-label="Close dialog"
                        className="text-stone-600"
                    >
                        <X className="size-4" />
                    </Button>
                </div>

                <DialogDescription>
                    Update your pending reservation and save your changes.
                </DialogDescription>

                <ReservationForm
                    key={reservation.id}
                    currentUser={currentUser}
                    reservation={reservation}
                    updateReservation={updateReservation}
                    onSaved={onClose}
                    onSubmittingChange={handleSubmittingChange}
                />

                <div className="flex justify-end">
                    <Button
                        type="button"
                        variant="outline"
                        disabled={isSubmitting}
                        onClick={handleClose}
                        className="h-auto px-4 py-3"
                    >
                        Cancel
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
