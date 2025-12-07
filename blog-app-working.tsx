import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, User, LogOut, Menu, X, Tag, MessageSquare, Moon, Sun } from 'lucide-react';

function BlogApp() {
  const [darkMode, setDarkMode] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [view, setView] = useState('list');
  const [blogs, setBlogs] = useState([]);
  const [tags, setTags] = useState([]);
  const [comments, setComments] = useState([]);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [editingBlog, setEditingBlog] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTags, setFilterTags] = useState([]);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [sortBy, setSortBy] = useState('createdAt-desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [authView, setAuthView] = useState('login');
  const [notification, setNotification] = useState(null);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [blogForm, setBlogForm] = useState({ title: '', content: '', tags: [], status: 'DRAFT' });
  const [commentText, setCommentText] = useState('');

  useEffect(() => {
    const sampleTags = [
      { id: 1, name: 'Technology', slug: 'technology' },
      { id: 2, name: 'Design', slug: 'design' },
      { id: 3, name: 'Business', slug: 'business' },
      { id: 4, name: 'Lifestyle', slug: 'lifestyle' }
    ];
    
    const sampleBlogs = [
      {
        id: 1,
        title: 'Getting Started with Angular',
        slug: 'getting-started-with-angular',
        excerpt: 'Learn the basics of Angular framework and build your first application.',
        content: 'Angular is a powerful framework for building web applications. In this guide, we will explore the fundamentals of Angular development.',
        author: { username: 'admin', role: 'ADMIN' },
        tags: [1, 2],
        status: 'PUBLISHED',
        createdAt: new Date('2024-12-01'),
        updatedAt: new Date('2024-12-01')
      },
      {
        id: 2,
        title: 'Tailwind CSS Best Practices',
        slug: 'tailwind-css-best-practices',
        excerpt: 'Discover tips and tricks for writing better Tailwind CSS code.',
        content: 'Tailwind CSS provides utility-first classes that make styling efficient and maintainable.',
        author: { username: 'john_doe', role: 'USER' },
        tags: [2],
        status: 'PUBLISHED',
        createdAt: new Date('2024-11-28'),
        updatedAt: new Date('2024-11-29')
      }
    ];

    const sampleComments = [
      {
        id: 1,
        blogId: 1,
        author: { username: 'john_doe' },
        content: 'Great article! Very helpful.',
        status: 'APPROVED',
        createdAt: new Date('2024-12-02')
      }
    ];

    setTags(sampleTags);
    setBlogs(sampleBlogs);
    setComments(sampleComments);
  }, []);

  const showNotification = (message, type) => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleLogin = (e) => {
    if (e) e.preventDefault();
    const user = { 
      username: loginForm.username, 
      email: 'user@example.com', 
      role: loginForm.username === 'admin' ? 'ADMIN' : 'USER' 
    };
    setCurrentUser(user);
    setView('list');
    showNotification('Login successful!', 'success');
  };

  const handleRegister = (e) => {
    if (e) e.preventDefault();
    if (registerForm.password !== registerForm.confirmPassword) {
      showNotification('Passwords do not match', 'error');
      return;
    }
    showNotification('Registration successful!', 'success');
    setAuthView('login');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView('list');
    showNotification('Logged out', 'success');
  };

  const handleCreateBlog = (e) => {
    if (e) e.preventDefault();
    const newBlog = {
      id: blogs.length + 1,
      title: blogForm.title,
      slug: blogForm.title.toLowerCase().replace(/\s+/g, '-'),
      excerpt: blogForm.content.substring(0, 150),
      content: blogForm.content,
      author: { username: currentUser.username, role: currentUser.role },
      tags: blogForm.tags,
      status: blogForm.status,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    setBlogs([...blogs, newBlog]);
    setBlogForm({ title: '', content: '', tags: [], status: 'DRAFT' });
    setView('list');
    showNotification('Blog created!', 'success');
  };

  const handleUpdateBlog = (e) => {
    if (e) e.preventDefault();
    const updatedBlogs = blogs.map(blog => 
      blog.id === editingBlog.id 
        ? { ...blog, title: blogForm.title, content: blogForm.content, tags: blogForm.tags, status: blogForm.status, updatedAt: new Date() }
        : blog
    );
    setBlogs(updatedBlogs);
    setBlogForm({ title: '', content: '', tags: [], status: 'DRAFT' });
    setEditingBlog(null);
    setView('list');
    showNotification('Blog updated!', 'success');
  };

  const handleDeleteBlog = (blogId) => {
    if (window.confirm('Delete this blog?')) {
      setBlogs(blogs.filter(blog => blog.id !== blogId));
      setView('list');
      showNotification('Blog deleted!', 'success');
    }
  };

  const startEditBlog = (blog) => {
    setEditingBlog(blog);
    setBlogForm({ title: blog.title, content: blog.content, tags: blog.tags, status: blog.status });
    setView('editor');
  };

  const canEditBlog = (blog) => {
    if (!currentUser) return false;
    return currentUser.role === 'ADMIN' || blog.author.username === currentUser.username;
  };

  const handleAddComment = (e) => {
    if (e) e.preventDefault();
    const newComment = {
      id: comments.length + 1,
      blogId: selectedBlog.id,
      author: { username: currentUser.username },
      content: commentText,
      status: 'APPROVED',
      createdAt: new Date()
    };
    setComments([...comments, newComment]);
    setCommentText('');
    showNotification('Comment added!', 'success');
  };

  const getFilteredBlogs = () => {
    let filtered = [...blogs];
    if (searchQuery) {
      filtered = filtered.filter(blog => 
        blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        blog.excerpt.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (filterTags.length > 0) {
      filtered = filtered.filter(blog => filterTags.every(tagId => blog.tags.includes(tagId)));
    }
    if (filterStatus !== 'ALL') {
      filtered = filtered.filter(blog => blog.status === filterStatus);
    }
    return filtered;
  };

  const filteredBlogs = getFilteredBlogs();
  const paginatedBlogs = filteredBlogs.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.ceil(filteredBlogs.length / pageSize);

  const getTagName = (tagId) => {
    const tag = tags.find(t => t.id === tagId);
    return tag ? tag.name : '';
  };

  const getBlogComments = (blogId) => {
    return comments.filter(c => c.blogId === blogId);
  };

  const bg = darkMode ? 'bg-gray-900' : 'bg-gray-50';
  const text = darkMode ? 'text-gray-100' : 'text-gray-900';
  const card = darkMode ? 'bg-gray-800' : 'bg-white';
  const border = darkMode ? 'border-gray-700' : 'border-gray-200';
  const input = darkMode ? 'bg-gray-700 text-white' : 'bg-white text-gray-900';

  return (
    <div className={`min-h-screen ${bg} ${text}`}>
      {notification && (
        <div className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg ${notification.type === 'error' ? 'bg-red-500' : 'bg-green-500'} text-white`}>
          {notification.message}
        </div>
      )}

      <header className={`${card} border-b ${border} sticky top-0 z-40`}>
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-bold text-blue-600 cursor-pointer" onClick={() => setView('list')}>BlogApp</h1>
              <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700">
                {darkMode ? <Sun size={20} /> : <Moon size={20} />}
              </button>
            </div>
            <div className="flex items-center gap-4">
              {currentUser && (
                <button onClick={() => { setBlogForm({ title: '', content: '', tags: [], status: 'DRAFT' }); setEditingBlog(null); setView('editor'); }} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg">
                  <Plus size={16} />
                  <span>New Post</span>
                </button>
              )}
              {currentUser ? (
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium">{currentUser.username}</span>
                  <button onClick={handleLogout} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg">
                    <LogOut size={16} />
                  </button>
                </div>
              ) : (
                <button onClick={() => setView('auth')} className="px-4 py-2 bg-blue-600 text-white rounded-lg">Login</button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {view === 'auth' && (
          <div className="max-w-md mx-auto">
            <div className={`${card} rounded-lg shadow-lg p-8`}>
              <div className="flex gap-4 mb-6">
                <button onClick={() => setAuthView('login')} className={`flex-1 py-2 rounded-lg ${authView === 'login' ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700'}`}>Login</button>
                <button onClick={() => setAuthView('register')} className={`flex-1 py-2 rounded-lg ${authView === 'register' ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700'}`}>Register</button>
              </div>
              {authView === 'login' ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Username</label>
                    <input type="text" value={loginForm.username} onChange={(e) => setLoginForm({...loginForm, username: e.target.value})} className={`w-full px-4 py-2 rounded-lg border ${border} ${input}`} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Password</label>
                    <input type="password" value={loginForm.password} onChange={(e) => setLoginForm({...loginForm, password: e.target.value})} className={`w-full px-4 py-2 rounded-lg border ${border} ${input}`} />
                  </div>
                  <button onClick={handleLogin} className="w-full py-2 bg-blue-600 text-white rounded-lg">Login</button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Username</label>
                    <input type="text" value={registerForm.username} onChange={(e) => setRegisterForm({...registerForm, username: e.target.value})} className={`w-full px-4 py-2 rounded-lg border ${border} ${input}`} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Email</label>
                    <input type="email" value={registerForm.email} onChange={(e) => setRegisterForm({...registerForm, email: e.target.value})} className={`w-full px-4 py-2 rounded-lg border ${border} ${input}`} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Password</label>
                    <input type="password" value={registerForm.password} onChange={(e) => setRegisterForm({...registerForm, password: e.target.value})} className={`w-full px-4 py-2 rounded-lg border ${border} ${input}`} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Confirm Password</label>
                    <input type="password" value={registerForm.confirmPassword} onChange={(e) => setRegisterForm({...registerForm, confirmPassword: e.target.value})} className={`w-full px-4 py-2 rounded-lg border ${border} ${input}`} />
                  </div>
                  <button onClick={handleRegister} className="w-full py-2 bg-blue-600 text-white rounded-lg">Register</button>
                </div>
              )}
            </div>
          </div>
        )}

        {view === 'list' && (
          <div>
            <div className={`${card} rounded-lg shadow p-6 mb-6`}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <input type="text" placeholder="Search..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className={`px-4 py-2 rounded-lg border ${border} ${input}`} />
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className={`px-4 py-2 rounded-lg border ${border} ${input}`}>
                  <option value="ALL">All Status</option>
                  <option value="PUBLISHED">Published</option>
                  <option value="DRAFT">Draft</option>
                </select>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {tags.map(tag => (
                  <button key={tag.id} onClick={() => setFilterTags(prev => prev.includes(tag.id) ? prev.filter(id => id !== tag.id) : [...prev, tag.id])} className={`px-3 py-1 rounded-full text-sm ${filterTags.includes(tag.id) ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700'}`}>
                    {tag.name}
                  </button>
                ))}
              </div>
            </div>

            {paginatedBlogs.length === 0 ? (
              <div className={`${card} rounded-lg shadow p-12 text-center`}>
                <p>No blogs found</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {paginatedBlogs.map(blog => (
                  <div key={blog.id} className={`${card} rounded-lg shadow p-6`}>
                    <h3 className="text-xl font-semibold mb-2 cursor-pointer hover:text-blue-600" onClick={() => { setSelectedBlog(blog); setView('detail'); }}>{blog.title}</h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">{blog.excerpt}</p>
                    <div className="flex gap-2 mb-4">
                      {blog.tags.map(tagId => (
                        <span key={tagId} className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded text-xs">{getTagName(tagId)}</span>
                      ))}
                    </div>
                    <div className="flex justify-between text-sm text-gray-500">
                      <span>{blog.author.username}</span>
                      <span>{blog.createdAt.toLocaleDateString()}</span>
                    </div>
                    {canEditBlog(blog) && (
                      <div className="flex gap-2 mt-4">
                        <button onClick={() => startEditBlog(blog)} className="flex items-center gap-1 px-3 py-1 bg-blue-600 text-white rounded text-sm">
                          <Edit2 size={14} />
                          <span>Edit</span>
                        </button>
                        <button onClick={() => handleDeleteBlog(blog.id)} className="flex items-center gap-1 px-3 py-1 bg-red-600 text-white rounded text-sm">
                          <Trash2 size={14} />
                          <span>Delete</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {view === 'detail' && selectedBlog && (
          <div>
            <button onClick={() => setView('list')} className="mb-4 text-blue-600">← Back</button>
            <div className={`${card} rounded-lg shadow p-8`}>
              <h1 className="text-4xl font-bold mb-4">{selectedBlog.title}</h1>
              <p className="mb-8">{selectedBlog.content}</p>
              {currentUser && (
                <div className="mb-8">
                  <textarea value={commentText} onChange={(e) => setCommentText(e.target.value)} className={`w-full px-4 py-3 rounded-lg border ${border} ${input}`} rows={3} placeholder="Add a comment..." />
                  <button onClick={handleAddComment} className="mt-2 px-6 py-2 bg-blue-600 text-white rounded-lg">Post Comment</button>
                </div>
              )}
              <div className="space-y-4">
                {getBlogComments(selectedBlog.id).map(comment => (
                  <div key={comment.id} className="p-4 rounded-lg bg-gray-100 dark:bg-gray-700">
                    <div className="flex justify-between mb-2">
                      <span className="font-semibold">{comment.author.username}</span>
                      <span className="text-sm text-gray-500">{comment.createdAt.toLocaleDateString()}</span>
                    </div>
                    <p>{comment.content}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {view === 'editor' && currentUser && (
          <div>
            <button onClick={() => setView('list')} className="mb-4 text-blue-600">← Cancel</button>
            <div className={`${card} rounded-lg shadow p-8`}>
              <h2 className="text-3xl font-bold mb-6">{editingBlog ? 'Edit Blog' : 'Create Blog'}</h2>
              <form onSubmit={editingBlog ? handleUpdateBlog : handleCreateBlog} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Title</label>
                  <input type="text" value={blogForm.title} onChange={(e) => setBlogForm({...blogForm, title: e.target.value})} className={`w-full px-4 py-3 rounded-lg border ${border} ${input}`} required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Content</label>
                  <textarea value={blogForm.content} onChange={(e) => setBlogForm({...blogForm, content: e.target.value})} className={`w-full px-4 py-3 rounded-lg border ${border} ${input}`} rows={12} required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Tags</label>
                  <div className="flex flex-wrap gap-2">
                    {tags.map(tag => (
                      <button key={tag.id} type="button" onClick={() => setBlogForm(prev => ({ ...prev, tags: prev.tags.includes(tag.id) ? prev.tags.filter(id => id !== tag.id) : [...prev.tags, tag.id] }))} className={`px-3 py-1 rounded-full text-sm ${blogForm.tags.includes(tag.id) ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700'}`}>
                        {tag.name}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Status</label>
                  <select value={blogForm.status} onChange={(e) => setBlogForm({...blogForm, status: e.target.value})} className={`w-full px-4 py-2 rounded-lg border ${border} ${input}`}>
                    <option value="DRAFT">Draft</option>
                    <option value="PUBLISHED">Published</option>
                  </select>
                </div>
                <button type="submit" className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium">{editingBlog ? 'Update' : 'Create'}</button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default BlogApp;