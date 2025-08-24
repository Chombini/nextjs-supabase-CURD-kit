'use client';

import { useState, useEffect } from 'react';
import type { User } from '@/types/database';
import supabase from '@/lib/supabase';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Edit, Trash2Icon } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid'; 

export default function UsersManager() {
  const [users, setUsers] = useState<User[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [editId, setEditId] = useState<number | null>(null)
  const [formData, setFormData] = useState<Omit<User, 'id' | 'created_at'>>({
    name: '',
    age: 0,
    gender: '',
    weight: 0,
    phone: 0,
    email: '',
    address: '',
    emergencyContactName: '',
    emergencyContactPhone: 0,
    memberPhoto: '',
    membershipType: '',
  });

  useEffect(() => {
    async function fetchUsers() {
      const { data, error } = await supabase.from('users').select();
      if (error) {
        console.error('Error fetching users:', error);
      } else {
        setUsers(data ?? []);
      }
    }
    fetchUsers();
  }, [supabase]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'age' || name === 'weight' || name === 'phone' || name === 'emergencyContactPhone' ? Number(value) : value,
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let photoUrl = formData.memberPhoto; // Start with the existing photo URL

    // Part A: Upload image to Supabase Storage if a new file is selected
    if (file) {
      const fileName = `${uuidv4()}-${file.name}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('members_photo') // Use your bucket name
        .upload(fileName, file);

      if (uploadError) {
        console.error('Error uploading file:', uploadError);
        return; // Stop if upload fails
      }

      // Get the public URL of the uploaded image
      const { data: publicUrlData } = supabase
        .storage
        .from('members_photo')
        .getPublicUrl(fileName);
      
      photoUrl = publicUrlData.publicUrl;
    }
    
    // Part B: Insert or update user data with the photo URL
    const finalFormData = { ...formData, memberPhoto: photoUrl };

    if (editId) {
      // Update functionality
      const { data, error } = await supabase
        .from('users')
        .update(finalFormData)
        .eq('id', editId)
        .select();
      if (!error) {
        setUsers(users.map((user) => (user.id === editId ? data[0] : user)));
        handleClearForm();
      }
    } else {
      // Create functionality
      const { data, error } = await supabase
        .from('users')
        .insert([finalFormData])
        .select();
      if (!error) {
        setUsers((prevUsers) => [...prevUsers, ...(data ?? [])]);
        handleClearForm();
      }
    }
  };

  const startEdit = (user: User) => {
    setFormData({
      name: user.name, age: user.age, gender: user.gender, weight: user.weight,
      phone: user.phone, email: user.email, address: user.address,
      emergencyContactName: user.emergencyContactName,
      emergencyContactPhone: user.emergencyContactPhone,
      memberPhoto: user.memberPhoto, membershipType: user.membershipType,
    });
    setEditId(user.id);
  };

  const deleteUser = async (id: number) => {
    const { error } = await supabase.from('users').delete().eq('id', id);
    if (error) {
      console.error('Error deleting user:', error);
    } else {
      setUsers((prevUsers) => prevUsers.filter((user) => user.id !== id));
    }
  };

  const handleClearForm = () => {
    setFormData({
      name: '', age: 0, gender: '', weight: 0, phone: 0, email: '', address: '',
      emergencyContactName: '', emergencyContactPhone: 0, memberPhoto: '', membershipType: '',
    });
    setEditId(null);
    setFile(null)
  };

  return (
    <div className="flex justify-center items-center gap-2 p-2">
        <form onSubmit={handleSubmit}>
            <Input name="name" type="text" value={formData.name} onChange={handleChange} placeholder="Name" required />
            <Input name="age" type="number" value={formData.age} onChange={handleChange} placeholder="Age" required />
            <Input name="gender" type="text" value={formData.gender} onChange={handleChange} placeholder="Gender" required />
            <Input name="weight" type="number" value={formData.weight} onChange={handleChange} placeholder="Weight" required />
            <Input name="phone" type="number" value={formData.phone} onChange={handleChange} placeholder="Phone" required />
            <Input name="email" type="email" value={formData.email} onChange={handleChange} placeholder="Email" required />
            <Input name="address" type="text" value={formData.address} onChange={handleChange} placeholder="Address" required />
            <Input name="emergencyContactName" type="text" value={formData.emergencyContactName} onChange={handleChange} placeholder="Emergency Contact Name" required />
            <Input name="emergencyContactPhone" type="number" value={formData.emergencyContactPhone} onChange={handleChange} placeholder="Emergency Contact Phone" required />
            <Input
                name="memberPhoto"
                type="file"
                onChange={handleFileChange}
                accept="image/*"
            />
            {editId ? (
                <>
                    <Button type="submit">Save</Button>
                    <Button type="button" onClick={handleClearForm}>Cancel</Button>
                </>
                ) : (
                    <Button type="submit">Create User</Button>
                )}
        </form>
        <div className="flex flex-col gap-2 p-2 border-2 border-gray-300 rounded-md">
            <h1>Users</h1>
            <ul>
                {users.map((user) => (
                    <div key={user.id} className='flex justify-between items-center gap-2'>
                        <li key={user.id}>{user.name}</li>
                        {user.memberPhoto && <img src={user.memberPhoto} alt={user.name} width="100" />}
                        <button className='cursor-pointer' onClick={() => deleteUser(user.id)}><Trash2Icon className="w-4 h-4"/></button>
                        <button className='cursor-pointer' onClick={() => startEdit(user)}><Edit className="w-4 h-4" /></button>
                    </div>
                ))}
            </ul>
        </div>

    </div>
  );
}