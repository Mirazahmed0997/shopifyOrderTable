import { useEffect, useState } from "react";
import { useParams } from "react-router";


// types/order.ts

export interface Customer {
    name: string;
    phone: string;
    address: string;
}

export interface Product {
    product_id: number;
    title: string;
    handle: string;
    vendor: string;
    variant_id: number;
    sku: string | null;
    options?: string[];
    quantity: number;
    price: number;
    compare_at_price?: number;
}

export interface AdditionalProduct {
    variant_id: number;
    title: string;
    quantity: number;
    price: number;
}

export interface Pricing {
    subtotal: number;
    delivery: number;
    total: number;
}

export interface Order {
    _id: string;
    customer: Customer;
    main_product: Product;
    additional_products: AdditionalProduct[];
    pricing: Pricing;
    created_at: string;
    __v?: number;
}


const OrderInvoice = () => {
    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const { id } = useParams();

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const res = await fetch(`http://localhost:3000/apps/cod-order/${id}`);
                const data = await res.json();

                if (!data.success) throw new Error(data.message || "Failed to fetch order");
                setOrder(data.order);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        if (id) fetchOrder();
    }, [id]);

    if (loading) return <p className="text-muted-foreground">Loading order...</p>;
    if (error) return <p className="text-red-500">{error}</p>;
    if (!order) return <p>No order found</p>;

    const { customer, main_product, additional_products, pricing, created_at } = order;

    return (
        <div className="w-full mx-auto bg-white p-8 rounded-xl shadow-md">
            <h1 className="text-2xl font-bold mb-6">Invoice</h1>

            {/* Customer Info */}
            <section className="mb-6">
                <h2 className="text-lg font-semibold">Customer Information</h2>
                <p><strong>Name:</strong> {customer.name}</p>
                <p><strong>Phone:</strong> {customer.phone}</p>
                <p><strong>Address:</strong> {customer.address}</p>
            </section>

            {/* Order Date */}
            <section className="mb-6">
                <p><strong>Order Date:</strong> {new Date(created_at).toLocaleString()}</p>
            </section>

            {/* Products Table */}
            <section className="mb-6">
                <h2 className="text-lg font-semibold mb-2">Products</h2>
                <table className="w-full border-collapse border border-gray-300">
                    <thead>
                        <tr className="bg-gray-100">
                            <th className="border p-2 text-left">#</th>
                            <th className="border p-2 text-left">Product</th>
                            <th className="border p-2 text-left">Variants / Options</th>
                            <th className="border p-2 text-left">Quantity</th>
                            <th className="border p-2 text-left">Price</th>
                            <th className="border p-2 text-left">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        {/* Main Product */}
                        <tr>
                            <td className="border p-2">1</td>
                            <td className="border p-2">{main_product.title}</td>
                            <td className="border p-2">{main_product.options?.join(" / ")}</td>
                            <td className="border p-2">{main_product.quantity}</td>
                            <td className="border p-2">৳{main_product.price}</td>
                            <td className="border p-2">৳{main_product.price * main_product.quantity}</td>
                        </tr>

                        {/* Additional Products */}
                        {additional_products?.map((p, i) => (
                            <tr key={p.variant_id}>
                                <td className="border p-2">{i + 2}</td>
                                <td className="border p-2">{p.title}</td>
                                <td className="border p-2">-</td>
                                <td className="border p-2">{p.quantity}</td>
                                <td className="border p-2">৳{p.price}</td>
                                <td className="border p-2">৳{p.price * p.quantity}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>

            {/* Pricing Summary */}
            <section className="text-right">
                <p><strong>Subtotal:</strong> ৳{pricing.subtotal}</p>
                <p><strong>Delivery:</strong> ৳{pricing.delivery}</p>
                <p className="text-xl font-bold"><strong>Total:</strong> ৳{pricing.total}</p>
            </section>
        </div>
    );
};

export default OrderInvoice;
