import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'

interface ConfirmDeleteDialogProps {
    title: string
    description: string
    onClose: () => void
    onConfirm: () => Promise<string | null>
}

export default function ConfirmDeleteDialog({
                                                title,
                                                description,
                                                onClose,
                                                onConfirm,
                                            }: ConfirmDeleteDialogProps) {
    const [error, setError] = useState('')

    async function handleConfirm() {
        setError('')

        const deleteError = await onConfirm()

        if (deleteError) {
            setError(deleteError)
        }
    }

    return (
        <Dialog
            open
            onOpenChange={open => {
                if (!open) onClose()
            }}
        >
            <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-2xl p-7 sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-bold tracking-tight">
                        {title}
                    </DialogTitle>

                    <DialogDescription className="mt-2 text-stone-600">
                        {description}
                    </DialogDescription>
                </DialogHeader>

                {error && (
                    <p role="alert" className="text-sm text-red-700">
                        {error}
                    </p>
                )}

                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        className="h-auto px-4 py-3"
                    >
                        Cancel
                    </Button>

                    <Button
                        type="button"
                        onClick={handleConfirm}
                        className="h-auto bg-red-50 px-4 py-3 text-red-700 hover:bg-red-100"
                    >
                        Confirm deletion
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
