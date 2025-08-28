
'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { AppLogo } from '@/components/shared/icons';
import Link from 'next/link';
import { Loader } from 'lucide-react';
import { loginAction } from '@/app/actions';
import { getFarmers } from '@/services/firestore';

const formSchema = z.object({
  email: z.string().email('Invalid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

export type loginSchema = z.infer<typeof formSchema>;

export default function LoginPage() {
  const [isSubmitting, startSubmittingTransition] = useTransition();
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<loginSchema>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  async function onSubmit(values: loginSchema) {
    startSubmittingTransition(async () => {
      try {
        const result = await loginAction(values);
        if (result.success && result.customer) {
          toast({
            title: 'Login Successful!',
            description: `Welcome back, ${result.customer?.full_name}!`,
          });
          
          const { role, id, farm_name, farmer_id } = result.customer;
          const queryParams = new URLSearchParams();
          queryParams.set('role', role);

          if (role === 'farmer') {
            queryParams.set('farmerId', id);
            queryParams.set('farmName', farm_name || 'My Farm');
            router.push(`/dashboard?${queryParams.toString()}`);
          } else if (role === 'customer') {
             if (farmer_id) {
                // If customer has a farmer, we need to find that farmer's name.
                const allFarmers = await getFarmers();
                const myFarmer = allFarmers.find(f => f.id === farmer_id);
                if (myFarmer) {
                    queryParams.set('farmName', myFarmer.farm_name || 'Baqra Mandi');
                }
             }
            router.push(`/my-animals?${queryParams.toString()}`);
          } else { // super_admin
             router.push(`/dashboard?${queryParams.toString()}`);
          }
        } else {
          toast({
            variant: 'destructive',
            title: 'Login Failed',
            description: result.message,
          });
        }
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Login Error',
          description: 'An unexpected error occurred. Please try again.',
        });
      }
    });
  }

  return (
    <div className="flex flex-col min-h-screen items-center justify-center p-4">
       <Link href="/" className="flex items-center gap-2 mb-6">
        <AppLogo className="w-8 h-8 text-primary" />
        <h1 className="text-xl font-bold tracking-tight">
          Baqra Mandi Manager
        </h1>
      </Link>
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl">Login</CardTitle>
          <CardDescription>Enter your email and password to access your portal.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="you@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting && <Loader className="animate-spin mr-2" />}
                Login
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
