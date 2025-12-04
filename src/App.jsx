import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

// The API endpoint for your Express server
const API_URL = `${import.meta.env.VITE_API_URL}/api/books`;


// Component for a single book item in the list - Use React.memo for stability
const BookItem = React.memo(({ book, onEdit, onDelete }) => (
    <div className="flex items-center justify-between p-4 bg-parchment-bg border border-aged-border rounded-lg shadow-md transition duration-300 hover:shadow-lg hover:bg-aged-border/20">
        <div className="flex-1 min-w-0">
            <p className="text-xl font-serif font-bold text-sepia-ink truncate" title={book.title}>
                {book.title}
            </p>
            <p className="text-sm text-aged-gray mt-1">
                <span className="font-medium">Author:</span> {book.author}
            </p>
            <p className="text-sm text-aged-gray">
                <span className="font-medium">ISBN:</span> {book.isbn} | 
                <span className="font-medium ml-2">Year:</span> {book.publication_year || 'N/A'}
            </p>
        </div>
        <div className="flex space-x-2 ml-4">
            <button
                onClick={() => onEdit(book)}
                className="p-2 rounded-full bg-book-accent hover:bg-book-accent/80 text-parchment-bg transition duration-200 shadow-md"
                title="Edit Book"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
            </button>
            <button
                onClick={() => onDelete(book.id, book.title)}
                className="p-2 rounded-full bg-red-800 hover:bg-red-700 text-parchment-bg transition duration-200 shadow-md"
                title="Delete Book"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
            </button>
        </div>
    </div>
));


export default function App() {
    const [books, setBooks] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const [formInput, setFormInput] = useState({
        title: '',
        author: '',
        publication_year: '',
        isbn: ''
    });

    const [isEditing, setIsEditing] = useState(false);
    const [currentBookId, setCurrentBookId] = useState(null);
    const [statusMessage, setStatusMessage] = useState({ type: '', text: '' }); 

    const clearStatus = (delay = 5000) => {
        setTimeout(() => setStatusMessage({ type: '', text: '' }), delay);
    }

    // Stable READ operation
    const fetchBooks = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await axios.get(API_URL);
            setBooks(response.data);
        } catch (error) {
            console.error("Error fetching books:", error);
            setStatusMessage({ type: 'error', text: 'Failed to connect to the Bookstore API (port 3001). Is the server running?' });
            clearStatus(8000);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchBooks();
    }, [fetchBooks]);


    // Stable Input Change Handler (Fixes cursor jump)
    const handleChange = (e) => {
        setFormInput(prevInput => ({
            ...prevInput,
            [e.target.name]: e.target.value
        }));
    };

    // CREATE Operation
    const handleAddBook = async (e) => {
        e.preventDefault();
        
        if (!formInput.title || !formInput.author || !formInput.isbn) {
            setStatusMessage({ type: 'error', text: 'Title, Author, and ISBN are required.' });
            clearStatus();
            return;
        }

        try {
            await axios.post(API_URL, formInput);

            setStatusMessage({ type: 'success', text: `Book "${formInput.title}" added successfully!` });
            
            setFormInput({ title: '', author: '', publication_year: '', isbn: '' });
            fetchBooks();

        } catch (error) {
            console.error("Error adding book:", error.response?.data || error);
            const msg = error.response?.data?.message || 'Failed to add book.';
            setStatusMessage({ type: 'error', text: msg });
        }
        clearStatus();
    };

    // Stable Edit start handler
    const handleEditBook = useCallback((book) => {
        setFormInput({
            title: book.title,
            author: book.author,
            publication_year: String(book.publication_year || ''),
            isbn: book.isbn
        });
        setCurrentBookId(book.id);
        setIsEditing(true);
        setStatusMessage({ type: 'info', text: `Editing book: "${book.title}"` });
        clearStatus(8000);
    }, []); 

    // UPDATE Operation
    const handleUpdateBook = async (e) => {
        e.preventDefault();
        if (!currentBookId) return;

        try {
            await axios.put(`${API_URL}/${currentBookId}`, formInput);

            setStatusMessage({ type: 'success', text: `Book ID ${currentBookId} updated successfully!` });
            
            handleCancelEdit();
            fetchBooks();
        } catch (error) {
            console.error("Error updating book:", error.response?.data || error);
            const msg = error.response?.data?.message || 'Failed to update book.';
            setStatusMessage({ type: 'error', text: msg });
        }
        clearStatus();
    };

    // Stable DELETE Operation
    const handleDeleteBook = useCallback(async (id, title) => {
        if (!window.confirm(`Are you sure you want to delete the book: "${title}"?`)) {
            return;
        }

        try {
            await axios.delete(`${API_URL}/${id}`);
            
            setStatusMessage({ type: 'success', text: `Book "${title}" deleted successfully.` });
            
            fetchBooks();
        } catch (error) {
            console.error("Error deleting book:", error.response?.data || error);
            const msg = error.response?.data?.message || 'Failed to delete book.';
            setStatusMessage({ type: 'error', text: msg });
        }
        clearStatus();
    }, [fetchBooks]); 

    // Cancel Editing
    const handleCancelEdit = () => {
        setFormInput({ title: '', author: '', publication_year: '', isbn: '' });
        setCurrentBookId(null);
        setIsEditing(false);
        setStatusMessage({ type: '', text: '' });
    };

    const getStatusClasses = (type) => {
        switch (type) {
            case 'success':
                return 'bg-green-700 text-parchment-bg';
            case 'error':
                return 'bg-red-700 text-parchment-bg';
            case 'info':
                return 'bg-book-accent text-parchment-bg';
            default:
                return 'hidden opacity-0'; 
        }
    };

    const BookForm = () => (
        <form 
            onSubmit={isEditing ? handleUpdateBook : handleAddBook}
            className="p-6 bg-parchment-bg border border-aged-border rounded-lg shadow-xl space-y-4"
        >
            <h2 className="text-2xl font-serif text-sepia-ink mb-4 border-b border-aged-border pb-2">
                {isEditing ? 'Edit Book Details' : 'Add New Manuscript'}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input 
                    type="text" 
                    name="title" 
                    placeholder="Title (e.g., Moby Dick)" 
                    value={formInput.title}
                    onChange={handleChange}
                    required
                    className="p-3 border border-aged-border rounded-sm bg-parchment-bg text-sepia-ink placeholder-aged-gray focus:ring-book-accent focus:border-book-accent transition font-serif"
                />
                <input 
                    type="text" 
                    name="author" 
                    placeholder="Author (e.g., Herman Melville)" 
                    value={formInput.author}
                    onChange={handleChange}
                    required
                    className="p-3 border border-aged-border rounded-sm bg-parchment-bg text-sepia-ink placeholder-aged-gray focus:ring-book-accent focus:border-book-accent transition font-serif"
                />
                <input 
                    type="text" 
                    name="isbn" 
                    placeholder="ISBN (e.g., 9780142437247)" 
                    value={formInput.isbn}
                    onChange={handleChange}
                    required
                    className="p-3 border border-aged-border rounded-sm bg-parchment-bg text-sepia-ink placeholder-aged-gray focus:ring-book-accent focus:border-book-accent transition font-serif"
                />
                <input 
                    type="number" 
                    name="publication_year" 
                    placeholder="Year (e.g., 1851)" 
                    value={formInput.publication_year}
                    onChange={handleChange}
                    className="p-3 border border-aged-border rounded-sm bg-parchment-bg text-sepia-ink placeholder-aged-gray focus:ring-book-accent focus:border-book-accent transition font-serif"
                />
            </div>
            
            <div className="flex justify-end space-x-3 pt-2">
                {isEditing && (
                    <button 
                        type="button" 
                        onClick={handleCancelEdit}
                        className="px-6 py-3 bg-aged-gray text-parchment-bg font-serif rounded-sm hover:bg-aged-gray/80 transition duration-300 shadow-md"
                    >
                        Cancel
                    </button>
                )}
                <button 
                    type="submit" 
                    className={`px-6 py-3 font-serif rounded-sm transition duration-300 shadow-lg ${
                        isEditing 
                            ? 'bg-book-accent text-parchment-bg hover:bg-book-accent/90' 
                            : 'bg-sepia-ink text-parchment-bg hover:bg-sepia-ink/90'
                    }`}
                >
                    {isEditing ? 'Save Changes' : 'Commit to Catalog'}
                </button>
            </div>
        </form>
    );

    return (
        // The background color is now fully managed by Tailwind classes here:
        <div className="min-h-screen p-4 sm:p-8 font-sans bg-parchment-bg">
            <header className="text-center mb-8">
                <h1 className="text-5xl font-serif font-extrabold text-sepia-ink shadow-md">
                    The Archive's Inventory
                </h1>
                <p className="text-aged-gray mt-2 font-serif italic">
                    Fullstack CRUD with React, Express, and MySQL.
                </p>
                <p className="text-sm text-aged-border mt-1">
                    Frontend (Vite): <code className="text-book-accent">http://localhost:5173</code> | Backend (Express): <code className="text-book-accent">http://localhost:3001</code>
                </p>
            </header>

            <main className="max-w-4xl mx-auto space-y-8">
                {/* Status Message Display */}
                <div 
                    className={`p-3 text-center rounded-lg font-medium transition duration-300 ${getStatusClasses(statusMessage.type)}`}
                    style={{ opacity: statusMessage.text ? 1 : 0, height: statusMessage.text ? 'auto' : 0, overflow: 'hidden' }}
                >
                    {statusMessage.text}
                </div>

                {/* Book Management Form */}
                <BookForm />

                {/* Book List / Read */}
                <section className="p-6 bg-aged-border/30 border border-aged-border rounded-lg shadow-xl">
                    <h2 className="text-3xl font-serif text-sepia-ink mb-6 border-b border-aged-border pb-3">
                        Manuscript Catalog ({books.length})
                    </h2>
                    
                    {isLoading ? (
                        <div className="text-book-accent text-center py-10">
                            <svg className="animate-spin h-8 w-8 mx-auto mb-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Loading archives...
                        </div>
                    ) : (
                        books.length === 0 ? (
                            <p className="text-center text-aged-gray py-10 font-serif">
                                No manuscripts found. Begin cataloging above!
                            </p>
                        ) : (
                            <div className="space-y-4">
                                {books.map((book) => (
                                    <BookItem 
                                        key={book.id} 
                                        book={book} 
                                        onEdit={handleEditBook} 
                                        onDelete={handleDeleteBook} 
                                    />
                                ))}
                            </div>
                        )
                    )}
                </section>
            </main>
        </div>
    );
    <h1 className="text-4xl font-bold text-red-500">
  Tailwind is working!
</h1>

}