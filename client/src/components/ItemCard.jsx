// Nicholas Kulju

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './ItemCard.css';
import { API_BASE } from "../config";

const ItemCard = ({
    id,
    name,
    price,
    category,
    possibleEnchantments = [],
    currentEnchants = [],
    onAddEnchant,
    onAddToCart,
    onRemoveFromCart,
    imageFile,
    onUploadImage,
    quantity = 1,
    mode = "shop"
}) => {
    const [selectedEnchant, setSelectedEnchant] = useState( possibleEnchantments[0] ?? null );

    useEffect(() => {
        if (!possibleEnchantments.some( enchant => enchant._id === selectedEnchant?._id )) {
            setSelectedEnchant(possibleEnchantments[0] ?? null);
        }
    }, [possibleEnchantments]);

    const hasBonusEnchant = currentEnchants.some( enchant => enchant.bonus );
    const hasNonBonusEnchant = currentEnchants.some( enchant => !enchant.bonus );
    const enchantmentTotal = currentEnchants.reduce( (total, enchant) => total + (enchant.price || 0), 0 );
    const totalPrice = (price || 0) + enchantmentTotal;

    function handleAddEnchant() {
        if (!selectedEnchant) return;

        const existingIds = currentEnchants.map( enchant => enchant._id );

        if (existingIds.includes(selectedEnchant._id)) return;

        onAddEnchant?.([
            ...existingIds,
            selectedEnchant._id
        ]);
    }

    function handleRemoveEnchant() {
        if (!selectedEnchant) return;

        onAddEnchant?.(
            currentEnchants
                .filter(enchant => enchant._id !== selectedEnchant._id)
                .map(enchant => enchant._id)
        );
    }

    function handleSelectEnchant(e) {
        const enchant = possibleEnchantments.find( enchant => enchant._id === e.target.value );
        setSelectedEnchant(enchant ?? null);
    }

    return (
        <div className="item-card">
            <p>{category?.name}</p>

            <h3>
                {currentEnchants.map(enchant => (
                    <span key={enchant._id}>
                        {enchant.name}{' '}
                    </span>
                ))}
                {name}
            </h3>

            <p className="item-price">
                {mode === "cart" ? "Total Price:" : "Base Price:"}{' '}
                {mode === "cart" ? totalPrice * quantity : price}g
            </p>

            {imageFile ? (
                <img
                    className="item-image"
                    src={`${API_BASE}/uploads/${imageFile}`}
                    alt={name}
                />
            ) : (
                <div className="item-image placeholder">
                    No image
                </div>
            )}

            {mode === "shop" && onAddToCart && (
                <>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={e =>
                            e.target.files[0] &&
                            onUploadImage?.(e.target.files[0])
                        }
                    />

                    <button onClick={() => onAddToCart(id)}>
                        Add to Cart
                    </button>

                    <Link to={`/${id}`}>View Item</Link>
                </>
            )}

            {mode === "cart" && (
                <>
                    <label htmlFor={`enchant-${id}`}>
                        Choose Enchantment
                    </label>

                    <select
                        id={`enchant-${id}`}
                        value={selectedEnchant?._id ?? ""}
                        onChange={handleSelectEnchant}
                    >
                        <option value="">Choose an enchantment</option>

                        {possibleEnchantments.map(enchant => (
                            <option
                                key={enchant._id}
                                value={enchant._id}
                            >
                                {enchant.name} ({enchant.price}g)
                            </option>
                        ))}
                    </select>

                    <button
                        className='btn btn-primary'
                        onClick={handleAddEnchant}
                        disabled={
                            !selectedEnchant ||
                            currentEnchants.some(
                                enchant => enchant._id === selectedEnchant._id
                            ) ||
                            (selectedEnchant.bonus && hasBonusEnchant) ||
                            (!selectedEnchant.bonus && hasNonBonusEnchant)
                        }
                    >
                        Add Enchantment
                    </button>

                    <button
                        className="btn btn-danger"
                        onClick={handleRemoveEnchant}
                        disabled={
                            !selectedEnchant ||
                            !currentEnchants.some(
                                enchant => enchant._id === selectedEnchant._id
                            )
                        }
                    >
                        Remove Enchantment
                    </button>

                    <button
                        className="btn btn-danger"
                        onClick={() => onRemoveFromCart?.(id)}
                    >
                        Remove from Cart
                    </button>
                    
                    {hasNonBonusEnchant && (
                        <span className="badge-enchanted">
                            Only one non-bonus enchantment
                        </span>
                    )}

                </>
            )}
        </div>
    );
};

export default ItemCard;
