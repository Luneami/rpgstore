// Nicholas Kulju
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API_BASE, API_ITEMS, API_URL } from "../config";
import "./ItemDetails.css"
import "./ItemCard.css"

function ItemDetails() {
    const navigate = useNavigate();
    const { id } = useParams();
    const [item, setItem] = useState(null);
    const [enchantments, setEnchantments] = useState([]);
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const mode = !id ? 'create' : isEditing ? 'edit' : 'details';
    const [form, setForm] = useState({
        name: '',
        category: '',
        price: 0
    });
    const [error, setError] = useState(null);
    const [selectedBonus, setSelectedBonus] = useState("");
    const [selectedEnchantment, setSelectedEnchantment] = useState("");
    const [message, setMessage] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const filteredEnchantments = enchantments.filter(enchant =>
        enchant.category?.some(category =>
            (category._id || category).toString() === form.category
        )
    );

    function handleChange(e) {
        const { name, value } = e.target;
        setForm(prev => ({
            ...prev,
            [name]: name === "enchantments" ? (value ? [value] : []) : value
        }));

        if (name === "category") {
            setSelectedBonus("");
            setSelectedEnchantment("");
        }
    }

    async function handleSubmit(e) {
        e.preventDefault();

        setError(null);
        setMessage(null);
        setSubmitting(true);

        const selectedEnchantments = [
            selectedBonus,
            selectedEnchantment
        ].filter(Boolean);

        try {
            const res = await fetch(
                mode === "create" ? API_ITEMS : `${API_ITEMS}/${id}`,
                {
                    method: mode === "create" ? "POST" : "PUT",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include",
                    body: JSON.stringify({
                        name: form.name,
                        category: form.category,
                        price: Number(form.price),
                        enchantments: selectedEnchantments
                    })
                }
            );

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Failed to save item");
            }

            if (mode === "create") {
                navigate(`/${data._id}`);
                return;
            }

            const response = await fetch(`${API_ITEMS}/${id}`);

            if (!response.ok) {
                throw new Error("Failed to refresh item");
            }

            const updatedItem = await response.json();

            setItem(updatedItem);
            setIsEditing(false);
            setMessage("Item updated.");

        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    }

    useEffect(() => {
        if (!id) {
            setLoading(false);
            setItem(null);
            return;
        }

        async function fetchItem() {
            setLoading(true);
            try {
                const res = await fetch(`${API_ITEMS}/${id}`);
                if (!res.ok) throw new Error("Failed to fetch item");

                const data = await res.json();
                setItem(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        fetchItem();
    }, [id]);

    useEffect(() => {
        if (mode === 'details') return;

        async function fetchOptions() {
            try {
                const [enchantRes, categoryRes] = await Promise.all([
                    fetch(`${API_URL}/enchantments/`),
                    fetch(`${API_URL}/categories`)
                ]);

                if (!enchantRes.ok || !categoryRes.ok) {
                    throw new Error("Failed to fetch options");
                }

                setEnchantments(await enchantRes.json());
                setCategories(await categoryRes.json());
            } catch (err) {
                setError(err.message);
            }
        }

        fetchOptions();
    }, [mode]);

    function handleCancelEdit() {
        setIsEditing(false);
        setForm({ name: '', category: '' });
        setSelectedBonus("");
        setSelectedEnchantment("");
    }

    async function handleDeleteItem() {
        const confirmed = window.confirm(
            "Are you sure you want to delete this item?"
        );

        if (!confirmed) return;

        fetch(`${API_ITEMS}/${id}`, {
            method: "DELETE",
            credentials: "include"
        })
            .then(res => {
                if (!res.ok) {
                    throw new Error("Failed to delete item");
                }

                if (res.status === 204) {
                    return;
                }

                return res.json();
            })
            .then(() => navigate('/'))
            .catch(err => setError(err.message));
    }


    function handleEditItem() {
        setForm({
            name: item.name,
            category: item.category?._id || item.category || ""
        });

        setSelectedBonus(
            item.enchantments?.find(enchant => enchant.bonus)?._id || ""
        );

        setSelectedEnchantment(
            item.enchantments?.find(enchant => !enchant.bonus)?._id || ""
        );

        setIsEditing(true);
    }

    if (loading) return <p>Loading item...</p>;
    if (error) return <p>{error}</p>;
    if (mode !== 'create' && !item) return <p>Item not found</p>;

    return (
        <>
            {item?.imageFile && (
                <img
                src={`${API_BASE}/uploads/${item.imageFile}`}
                alt={item.name}
                />
            )}
            {error && <p className="status-message error">{error}</p>}
            {message && <p className="status-message loading">{message}</p>}
            <div className="item-card">
                {mode === 'details' ? (
                    <h1>{item.name}</h1>
                ) : (
                    <>
                        <label htmlFor="name">Item Name</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            required
                        />
                    </>
                )}

                {mode === 'details' ? (
                    <p>Category: {item.category?.name}</p>
                ) : (
                    <>
                        <label htmlFor="category">Category</label>
                        <select
                            id="category"
                            name="category"
                            value={form.category || ""}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select a category</option>
                            {categories.map(category => (
                                <option key={category._id} value={category._id}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </>
                )}
                
                {mode === 'details' ? (
                    <>
                        <h3>Enchantments</h3>

                        {item.enchantments?.length > 0 ? (
                            item.enchantments.map(enchant => (
                                <div key={enchant._id}>
                                    <p>{enchant.name}</p>
                                    <p>{enchant.bonus ? "Bonus" : "Non-bonus"}</p>
                                    <p>{enchant.price}g</p>
                                </div>
                            ))
                        ) : (
                            <p>No enchantments</p>
                        )}
                    </>
                ) : (
                    <>
                        {/* {filteredEnchantments.some(enchant => enchant.bonus) && (
                            <>
                                <label htmlFor="bonus">Bonus Enchantment</label>
                                <select
                                    id="bonus"
                                    value={selectedBonus}
                                    onChange={e => setSelectedBonus(e.target.value)}
                                >
                                    <option value="">No bonus enchantment</option>

                                    {filteredEnchantments
                                        .filter(enchant => enchant.bonus)
                                        .map(enchant => (
                                            <option key={enchant._id} value={enchant._id}>
                                                {enchant.name} ({enchant.price}g)
                                            </option>
                                        ))}
                                </select>
                            </>
                        )}

                        {filteredEnchantments.some(enchant => !enchant.bonus) && (
                            <>
                                <label htmlFor="enchantments">Enchantment</label>
                                <select
                                    id="enchantments"
                                    value={selectedEnchantment}
                                    onChange={e => setSelectedEnchantment(e.target.value)}
                                >
                                    <option value="">No enchantment</option>

                                    {filteredEnchantments
                                        .filter(enchant => !enchant.bonus)
                                        .map(enchant => (
                                            <option key={enchant._id} value={enchant._id}>
                                                {enchant.name} ({enchant.price}g)
                                            </option>
                                        ))}
                                </select>
                            </>
                        )} */}
                    </>
                )}

                {mode === 'details' ? (
                    <p>Price: {item.price}g</p>
                ) : (
                    <>
                        <label htmlFor="price">Item Price (g)</label>
                        <input
                            type="number"
                            id="price"
                            name="price"
                            min="0"
                            value={form.price}
                            onChange={handleChange}
                            required
                        />
                    </>
                )}

                {mode === 'details' ? (
                    <button className="btn btn-edit" onClick={handleEditItem}>
                        Edit Item
                    </button>
                ) : (
                    <>
                        <button onClick={handleSubmit} disabled={submitting}>
                            {submitting ? "Saving..." : "Confirm"}
                        </button>

                        {mode === 'edit' && (
                            <button onClick={handleCancelEdit}>
                                Cancel
                            </button>
                        )}
                    </>
                )}

                {mode !== 'create' && (
                    <button className="btn btn-danger" onClick={handleDeleteItem}>
                        Delete Item
                    </button>
                )}
            </div>
        </>
    );
}

export default ItemDetails;