// Nicholas Kulju

import { useState } from 'react';
import { Link } from 'react-router-dom';
import './ItemCard.css';
import { API_BASE } from "../config";

const ItemCard = ({
    id,
    name,
    category,
    possibleEnchantments = [],
    currentEnchants = [],
    onAddEnchant,
    onAddToCart,
    imageFile,
    onUploadImage,
    mode = "shop"
}) => {
    const [selectedEnchant, setSelectedEnchant] = useState(
        possibleEnchantments[0] ?? null
    );

    const hasNonBonusEnchant = currentEnchants.some(
        enchant => !enchant.bonus
    );

    return (
        <div className="item-card">
            <p>{category?.name}</p>

            <h3>
                {currentEnchants.map(enchant => (
                    <span key={enchant._id}>{enchant.name} </span>
                ))}
                {name}
            </h3>

            {imageFile ? (
                <img
                    className="product-image"
                    src={`${API_BASE}/uploads/${imageFile}`}
                    alt={name}
                />
            ) : (
                <div className="product-image placeholder">
                    No image
                </div>
            )}

            {mode === "shop" && (
                <>
                    <button
                        onClick={() => onAddToCart?.(id)}
                    >
                        Add to Cart
                    </button>

                    <Link to={`/${id}`}>View Item</Link>
                </>
            )}

            {mode === "cart" && (
                <>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={e =>
                            e.target.files[0] &&
                            onUploadImage?.(e.target.files[0])
                        }
                    />

                    <select
                        name="enchant"
                        value={selectedEnchant?._id ?? ""}
                        onChange={e => {
                            const enchant = possibleEnchantments.find(
                                enchant => enchant._id === e.target.value
                            );

                            setSelectedEnchant(enchant ?? null);
                        }}
                    >
                        <option value="">Choose an enchantment</option>

                        {possibleEnchantments.map(enchant => (
                            <option
                                key={enchant._id}
                                value={enchant._id}
                            >
                                {enchant.name}
                            </option>
                        ))}
                    </select>

                    <p>{selectedEnchant?.price ?? 0}g</p>

                    <button
                        onClick={() => onAddEnchant?.(selectedEnchant?.price ?? 0)}
                        disabled={!selectedEnchant || hasNonBonusEnchant}
                    >
                        Add Enchantment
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
