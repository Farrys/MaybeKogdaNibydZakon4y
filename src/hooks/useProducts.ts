import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  original_price?: number;
  category_id: number;
  image_url: string;
  images: string[];
  sizes: string[];
  colors: string[];
  stock_quantity: number;
  is_new: boolean;
  is_sale: boolean;
  features: string[];
  created_at: string;
  updated_at: string;
  category?: {
    name: string;
    slug: string;
  };
}

export const useProducts = (categorySlug?: string) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProducts();
  }, [categorySlug]);

  const fetchProducts = async () => {
    console.log('useProducts: Fetching products', { categorySlug });
    try {
      setLoading(true);
      setError(null);
      
      let query = supabase
        .from('products')
        .select(`
          *,
          category:categories(name, slug)
        `);

      if (categorySlug) {
        console.log('useProducts: Filtering by category:', categorySlug);
        query = query.eq('categories.slug', categorySlug);
      }

      const { data, error } = await query;

      if (error) {
        console.error('useProducts: Fetch error:', error);
        throw error;
      }
      
      console.log('useProducts: Fetched', data?.length || 0, 'products');
      setProducts(data || []);
    } catch (err) {
      console.error('useProducts: Error in fetchProducts:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const searchProducts = async (searchTerm: string) => {
    console.log('useProducts: Searching products for:', searchTerm);
    try {
      setLoading(true);
      setError(null);
      
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          category:categories(name, slug)
        `)
        .ilike('name', `%${searchTerm}%`);

      if (error) {
        console.error('useProducts: Search error:', error);
        throw error;
      }
      
      console.log('useProducts: Found', data?.length || 0, 'products for search');
      setProducts(data || []);
    } catch (err) {
      console.error('useProducts: Error in searchProducts:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return {
    products,
    loading,
    error,
    fetchProducts,
    searchProducts
  };
};

export const useProduct = (id: number) => {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    console.log('useProduct: Fetching product with ID:', id);
    try {
      setLoading(true);
      setError(null);
      
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          category:categories(name, slug)
        `)
        .eq('id', id)
        .single();

      if (error) {
        console.error('useProduct: Fetch error:', error);
        throw error;
      }
      
      console.log('useProduct: Fetched product:', data?.name);
      setProduct(data);
    } catch (err) {
      console.error('useProduct: Error in fetchProduct:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return {
    product,
    loading,
    error,
    fetchProduct
  };
};