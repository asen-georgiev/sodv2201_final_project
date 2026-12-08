import {useState,useRef} from 'react'
import HomeHero from '@/components/home/HomeHero'
import HomeBenefits from '@/components/home/HomeBenefits'
import FeaturedDishes from '@/components/home/FeaturedDishes'
import DishDetailsDialog from '@/components/home/DishDetailsDialog'
import ReservationCallout from '@/components/home/ReservationCallout'
import useAuth from '@/hooks/useAuth'
import useCart from '@/hooks/useCart'
import useData from '@/hooks/useData'
import type {MenuItem} from '@/types/menu'
import {Alert, AlertDescription, AlertTitle} from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

export default function HomePage() {
    const {menu, loading, errors, refreshMenu} = useData()
    const {currentUser} = useAuth()
    const {addItem, isLoading,isUpdating} = useCart()
    const [selectedDish, setSelectedDish] = useState<MenuItem | null>(null)
    const [cartError, setCartError] = useState('')
    const [isAdding, setIsAdding] = useState(false)
    const addingRef = useRef(false)

    const featuredDishes = menu
        .filter(item => item.isPopular && item.isAvailable)
        .slice(0, 3)

    async function handleAddToCart(dish: MenuItem) {
        if (
            !dish.isAvailable ||
            currentUser?.role !== 'customer' ||
            isLoading ||
            isUpdating ||
            addingRef.current
        ) {
            return
        }

        addingRef.current = true
        setIsAdding(true)
        setCartError('')

        try {
            await addItem(dish.id)
            setSelectedDish(null)
        } catch (error) {
            setCartError(
                error instanceof Error
                    ? error.message
                    : 'Could not add this dish. Please try again.',
            )
        } finally {
            addingRef.current = false
            setIsAdding(false)
        }
    }

    return (
        <div className="pb-20 md:pb-16">
            <HomeHero dish={featuredDishes[0]}/>

            <HomeBenefits/>

            {errors.menu ? (
                <Alert variant="destructive" className="mt-10">
                    <AlertTitle>Could not load the menu</AlertTitle>

                    <AlertDescription>
                        <p>{errors.menu}</p>

                        <Button
                            type="button"
                            variant="outline"
                            disabled={loading.menu}
                            onClick={() => void refreshMenu()}
                            className="mt-3"
                        >
                            {loading.menu ? 'Loading…' : 'Try again'}
                        </Button>
                    </AlertDescription>
                </Alert>
            ) : (
                <FeaturedDishes
                    dishes={featuredDishes}
                    isLoading={loading.menu}
                    onSelect={dish => {
                        setCartError('')
                        setSelectedDish(dish)
                    }}
                />
            )}

            <ReservationCallout/>

            {selectedDish && (
                <DishDetailsDialog
                    dish={selectedDish}
                    canOrder={currentUser?.role === 'customer'}
                    isAdding={isAdding}
                    isBusy={isLoading || isUpdating || isAdding}
                    error={cartError}
                    onAddToCart={handleAddToCart}
                    onClose={() => {
                        if (!addingRef.current) {
                            setSelectedDish(null)
                            setCartError('')
                        }
                    }}
                />
            )}
        </div>
    )
}
