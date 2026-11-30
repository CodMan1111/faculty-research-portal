import { useState } from 'react';

type Bookmark = {
    id: string | number;
    title: string;
};

type BookmarksProps = {
    initialBookmarks: Bookmark[];
    onRemove: (id: string | number) => Promise<void>;
};

function Bookmarks({ initialBookmarks, onRemove }: BookmarksProps) {
    const [bookmarks, setBookmarks] = useState(initialBookmarks);
    const [error, setError] = useState('');
    const [removing, setRemoving] = useState(false);

    async function removeBookmark(id: string | number) {
        setError('');
        setRemoving(true);

        try {
            await onRemove(id);

            setBookmarks(current =>
                current.filter(bookmark => bookmark.id !== id)
            );
        } catch {
            setError('Unable to remove bookmark. Please try again.');
        } finally {
            setRemoving(false);
        }
    }

    return (
        <main className="container py-5">
            <div className="card shadow-sm p-4 mx-auto"
                 style={{ maxWidth: '800px' }}>

                <h1>My Bookmarks</h1>

                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                {bookmarks.length === 0 ? (
                    <p>You have no bookmarked projects.</p>
                ) : (
                    <div className="list-group">
                        {bookmarks.map(bookmark => (
                            <div
                                key={bookmark.id}
                                className="list-group-item d-flex flex-column
                                flex-sm-row align-items-sm-center
                                justify-content-between gap-3"
                            >
                                <span>{bookmark.title}</span>

                                <button
                                    type="button"
                                    className="btn btn-outline-danger"
                                    disabled={removing}
                                    onClick={() => removeBookmark(bookmark.id)}
                                >
                                    Remove
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}

export default Bookmarks;