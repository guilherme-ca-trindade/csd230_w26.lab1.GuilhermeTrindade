import { useContext } from 'react';
import { CartContext } from './CartContext.js';

export default function useCart() { return useContext(CartContext); }
