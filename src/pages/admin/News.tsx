import React, { useEffect, useState } from 'react';
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/auth';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import { generateSlug } from '../../lib/utils';

interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featured_image_url?: string;
  published: boolean;
  created_at: string;
  updated_at: string;
  author_id: string;
}

export default function AdminNews() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingArticle, setEditingArticle] = useState<NewsArticle | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const { user } = useAuthStore();

  useEffect(() => {
    loadArticles();
  }, []);

  const loadArticles = async () => {
    try {
      const { data, error } = await supabase
        .from('news')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setArticles(data || []);
    } catch (error) {
      console.error('Error loading articles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateArticle = () => {
    setEditingArticle(null);
    setIsCreating(true);
    setModalOpen(true);
  };

  const handleEditArticle = (article: NewsArticle) => {
    setEditingArticle(article);
    setIsCreating(false);
    setModalOpen(true);
  };

  const handleSaveArticle = async (formData: FormData) => {
    if (!user) return;

    try {
      const title = formData.get('title') as string;
      const articleData = {
        title,
        slug: generateSlug(title),
        excerpt: formData.get('excerpt') as string,
        content: formData.get('content') as string,
        featured_image_url: formData.get('featured_image_url') as string || null,
        published: formData.get('published') === 'on',
      };

      if (isCreating) {
        const { error } = await supabase
          .from('news')
          .insert({
            ...articleData,
            author_id: user.id,
          });

        if (error) throw error;
      } else if (editingArticle) {
        const { error } = await supabase
          .from('news')
          .update(articleData)
          .eq('id', editingArticle.id);

        if (error) throw error;
      }

      setModalOpen(false);
      setEditingArticle(null);
      setIsCreating(false);
      await loadArticles();
    } catch (error) {
      console.error('Error saving article:', error);
    }
  };

  const handleDeleteArticle = async (articleId: string) => {
    if (!confirm('Are you sure you want to delete this article?')) return;

    try {
      const { error } = await supabase
        .from('news')
        .delete()
        .eq('id', articleId);

      if (error) throw error;
      await loadArticles();
    } catch (error) {
      console.error('Error deleting article:', error);
    }
  };

  const handleTogglePublished = async (articleId: string, published: boolean) => {
    try {
      const { error } = await supabase
        .from('news')
        .update({ published: !published })
        .eq('id', articleId);

      if (error) throw error;
      await loadArticles();
    } catch (error) {
      console.error('Error updating article:', error);
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-200 rounded-2xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">News Management</h1>
          <p className="mt-2 text-gray-600">Create and manage company news articles</p>
        </div>
        <Button onClick={handleCreateArticle}>
          <PlusIcon className="w-4 h-4 mr-2" />
          Create Article
        </Button>
      </div>

      {/* Articles List */}
      <Card>
        <CardHeader>
          <CardTitle>Articles ({articles.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {articles.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">No articles created yet.</p>
              <Button onClick={handleCreateArticle}>Create Your First Article</Button>
            </div>
          ) : (
            <div className="space-y-4">
              {articles.map((article) => (
                <div key={article.id} className="border rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-semibold text-gray-900">{article.title}</h3>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          article.published 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {article.published ? 'Published' : 'Draft'}
                        </span>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                        {article.excerpt}
                      </p>

                      <div className="text-xs text-gray-500">
                        Created: {new Date(article.created_at).toLocaleDateString()}
                        {article.updated_at !== article.created_at && (
                          <span className="ml-4">
                            Updated: {new Date(article.updated_at).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 ml-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleTogglePublished(article.id, article.published)}
                      >
                        {article.published ? 'Unpublish' : 'Publish'}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditArticle(article)}
                      >
                        <PencilIcon className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteArticle(article.id)}
                      >
                        <TrashIcon className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Article Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={isCreating ? 'Create Article' : 'Edit Article'}
        maxWidth="2xl"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            handleSaveArticle(formData);
          }}
          className="space-y-4"
        >
          <Input
            name="title"
            label="Title"
            defaultValue={editingArticle?.title || ''}
            required
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Excerpt
            </label>
            <textarea
              name="excerpt"
              rows={3}
              placeholder="Brief summary of the article..."
              defaultValue={editingArticle?.excerpt || ''}
              className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Content (Markdown supported)
            </label>
            <textarea
              name="content"
              rows={12}
              placeholder="Write your article content here. You can use Markdown formatting..."
              defaultValue={editingArticle?.content || ''}
              className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-mono"
              required
            />
          </div>

          <Input
            name="featured_image_url"
            label="Featured Image URL (Optional)"
            type="url"
            placeholder="https://example.com/image.jpg"
            defaultValue={editingArticle?.featured_image_url || ''}
          />

          <div className="flex items-center">
            <input
              type="checkbox"
              name="published"
              id="published"
              defaultChecked={editingArticle?.published || false}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="published" className="ml-2 text-sm font-medium text-gray-700">
              Publish immediately
            </label>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              {isCreating ? 'Create Article' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}