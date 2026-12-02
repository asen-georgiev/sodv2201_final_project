import {ArrowRight} from 'lucide-react'
import {NavLink} from 'react-router-dom'
import UserPageHeader from '@/components/UserPageHeader'
import CartItems from '@/components/cart/CartItems'
import useCart from '@/hooks/useCart'
import CheckoutForm from '@/components/cart/CheckoutForm'
import type {CheckoutInput} from '@/components/cart/CheckoutForm'
import useAuth from '@/hooks/useAuth'
import {useState} from 'react'
import type {Order} from '@/types/order'
import {Alert, AlertDescription, AlertTitle,} from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

export default function CartPage() {
    const {
        cart,
        isLoading,
        isUpdating,
        error: providerError,
        refreshCart,
        updateQuantity,
        removeItem,
        checkout,
    } = useCart()
    const {currentUser} = useAuth()
    const [cartError, setCartError] = useState('')
    const [checkoutError, setCheckoutError] = useState('')
    const [createdOrder, setCreatedOrder] = useState<Order | null>(null)

    const total = Number(
        cart
            .reduce((sum, item) => sum + item.price * item.quantity, 0)
            .toFixed(2),
    )

    const checkoutDisabled =
        isLoading ||
        isUpdating ||
        Boolean(providerError) ||
        cart.length === 0 ||
        cart.some(item => !item.isAvailable)

    async function handleQuantityChange(menuItemId: string, quantity: number) {
        setCartError('')

        try {
            await updateQuantity(menuItemId, quantity)
        } catch (error) {
            setCartError(
                error instanceof Error ? error.message : 'Could not update your cart.',
            )
        }
    }

    async function handleRemove(menuItemId: string) {
        setCartError('')

        try {
            await removeItem(menuItemId)
        } catch (error) {
            setCartError(
                error instanceof Error ? error.message : 'Could not update your cart.',
            )
        }
    }

    async function handleCheckout(input: CheckoutInput) {
        setCheckoutError('')

        if (!currentUser || currentUser.role !== 'customer') {
            setCheckoutError('Sign in with a customer account to checkout.')
            return
        }

        if (cart.length === 0) {
            setCheckoutError('Your cart is empty.')
            return
        }

        if (input.fulfillmentType === 'delivery' && !input.deliveryAddress.trim()
        ) {
            setCheckoutError('Enter a delivery address.')
            return
        }

        if (cart.some(item => !item.isAvailable)) {
            setCheckoutError(
                'Some items are no longer available. Remove them before checkout.',
            )
            return
        }

        try {
            const order = await checkout(input)
            setCreatedOrder(order)
        } catch (error) {
            setCheckoutError(
                error instanceof Error ? error.message : 'Could not place your order.',
            )
        }
    }

    async function handleRetry() {
        setCartError('')

        try {
            await refreshCart()
        } catch (error) {
            setCartError(
                error instanceof Error
                    ? error.message
                    : 'Could not load your cart.',
            )
        }
    }

    return (
        <div className="py-10">
            <UserPageHeader
                eyebrow="A good meal is almost yours"
                title="Your cart."
                description="Make it your kind of meal. Review your items and choose how to enjoy them."
            />
            {(providerError || cartError) && (
                <Alert variant="destructive" className="mb-6">
                    <AlertTitle>Cart request failed</AlertTitle>

                    <AlertDescription>
                        <p>{cartError || providerError}</p>

                        <Button
                            type="button"
                            variant="outline"
                            disabled={isLoading || isUpdating}
                            onClick={handleRetry}
                            className="mt-3"
                        >
                            {isUpdating ? 'Loading…' : 'Try again'}
                        </Button>
                    </AlertDescription>
                </Alert>
            )}

            {checkoutError && (
                <Alert variant="destructive" className="mb-6">
                    <AlertTitle>Could not place order</AlertTitle>
                    <AlertDescription>{checkoutError}</AlertDescription>
                </Alert>
            )}

            {createdOrder && (
                <Alert className="mb-6 border-emerald-200 bg-emerald-50 text-emerald-900">
                    <AlertTitle>Order placed successfully</AlertTitle>
                    <AlertDescription>
                        Your ${createdOrder.total.toFixed(2)} order has been submitted.
                        You can find it in My Orders. No payment was collected.
                    </AlertDescription>
                </Alert>
            )}

            <div className="grid items-start gap-7 lg:grid-cols-[2fr_1fr]">
                <div className="space-y-6">
                    {isLoading ? (
                        <p className="py-8 text-center text-stone-600">
                            Loading your cart…
                        </p>
                    ) : providerError ? (
                        <p className="py-8 text-center text-stone-600">
                            Your cart could not be refreshed. Use Try again above.
                        </p>
                    ) : (
                        <CartItems
                            items={cart}
                            isUpdating={isUpdating}
                            onQuantityChange={handleQuantityChange}
                            onRemove={handleRemove}
                        />
                    )}

                    <div className="flex justify-center">
                        <NavLink
                            to="/menu"
                            className="inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold text-stone-600 hover:text-emerald-700"
                        >
                            <ArrowRight className="size-4"/>
                            Continue browsing
                        </NavLink>
                    </div>
                </div>

                <div>
                    {currentUser?.role === 'customer' ? (
                        <CheckoutForm
                            customerName={currentUser.name}
                            customerEmail={currentUser.email}
                            total={total}
                            disabled={checkoutDisabled}
                            onCheckout={handleCheckout}
                        />
                    ) : (
                        <p className="text-stone-600">
                            Sign in with a customer account to checkout.
                        </p>
                    )}
                </div>
            </div>
        </div>
    )
}
