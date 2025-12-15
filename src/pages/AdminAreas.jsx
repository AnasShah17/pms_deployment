import { useState, useEffect } from 'react';
import { db } from '../lib/db';
import { Plus, Trash, Edit } from 'lucide-react';

export default function AdminAreas() {
    const [areas, setAreas] = useState([]);

    useEffect(() => {
        loadAreas();
    }, []);

    const loadAreas = async () => {
        try {
            const result = await db.listAreas();
            setAreas(result.documents);
        } catch (error) {
            console.error("Failed to load areas", error);
        }
    };

    const handleAddArea = async () => {
        const name = prompt("Enter Area Name:");
        if (name) {
            try {
                const address = prompt("Enter Address:") || 'New Address';
                await db.addArea({
                    name,
                    address,
                    slots: 0, // In real app, we'd probably have a separate flow to init slots
                    description: 'Added via Admin',
                    imageUrl: 'https://via.placeholder.com/600'
                });
                loadAreas();
            } catch (error) {
                alert("Failed to add area");
            }
        }
    };

    const handleDelete = async (id) => {
        if (confirm("Delete this area?")) {
            try {
                await db.deleteArea(id);
                loadAreas();
            } catch (error) {
                alert("Failed to delete area");
            }
        }
    };

    return (
        <div className="container" style={{ padding: '2rem 1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
                <h1>Manage Areas</h1>
                <button onClick={handleAddArea} className="btn btn-primary">
                    <Plus size={16} style={{ marginRight: '0.5rem' }} /> Add Area
                </button>
            </div>

            <div className="card">
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ textAlign: 'left', borderBottom: '1px solid #e2e8f0' }}>
                            <th style={{ padding: '1rem' }}>Name</th>
                            <th style={{ padding: '1rem' }}>Address</th>
                            <th style={{ padding: '1rem' }}>Slots</th>
                            <th style={{ padding: '1rem' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {areas.map(area => (
                            <tr key={area.$id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                <td style={{ padding: '1rem' }}>{area.name}</td>
                                <td style={{ padding: '1rem' }}>{area.address}</td>
                                <td style={{ padding: '1rem' }}>{area.slots}</td>
                                <td style={{ padding: '1rem' }}>
                                    <button className="btn btn-outline btn-sm" style={{ marginRight: '0.5rem' }}>
                                        <Edit size={14} />
                                    </button>
                                    <button onClick={() => handleDelete(area.$id)} className="btn btn-outline btn-sm" style={{ color: '#ef4444', borderColor: '#ef4444' }}>
                                        <Trash size={14} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
