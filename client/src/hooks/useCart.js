// Nicholas Kulju
import { useState, useEffect } from "react";
import { CART_URL } from "../config";

export default function useCart(user) {
    const [cart, setCart] = useState([]);
    const [cartLoading, setCartLoading] = useState(true);
    const [cartError, setCartError] = useState(null);

    useEffect(() => {
        if (!user) {
            setCart([]);
            setCartLoading(false);
            return;
        }

        async function fetchCart() {
            try {
                setCartLoading(true);

                const response = await fetch(CART_URL, {
                    credentials: "include"
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || "Could not load cart");
                }

                setCart(data.items || []);
            } catch (err) {
                setCartError(err.message);
            } finally {
                setCartLoading(false);
            }
        }

        fetchCart();
    }, [user]);

    async function addToCart(itemId, quantity = 1) {
        const response = await fetch(CART_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({ itemId, quantity })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Could not add item");
        }

        setCart(data.items || []);
    }

    async function addEnchantment(itemId, enchantmentId) {
        const response = await fetch(
            `${CART_URL}/${itemId}/enchantments`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({ enchantmentId })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Could not add enchantment");
        }

        setCart(data.items || []);
    }

    async function removeFromCart(itemId) {
        const response = await fetch(`${CART_URL}/${itemId}`, {
            method: "DELETE",
            credentials: "include"
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Could not remove item");
        }

        setCart(data.items || []);
    }

    async function updateEnchantments(cartItemId, enchantments) {
        const response = await fetch(`${CART_URL}/${cartItemId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({ enchantments })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Could not update enchantments");
        }

        setCart(data.items || []);
    }

    return {
        cart,
        setCart,
        addToCart,
        updateEnchantments,
        removeFromCart,
        cartLoading,
        cartError
    };
}