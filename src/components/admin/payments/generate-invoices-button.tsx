
'use client';

import { Button } from '@/components/ui/button';
import { useTransition } from 'react';
import { useToast } from '@/hooks/use-toast';
import { generateMonthlyInvoicesAction } from '@/app/actions';
import { Loader, FilePlus2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface GenerateInvoicesButtonProps {
    role: 'super_admin' | 'farmer';
    farmerId?: string;
}

export function GenerateInvoicesButton({ role, farmerId }: GenerateInvoicesButtonProps) {
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();
    const router = useRouter();

    const handleGenerate = () => {
        startTransition(async () => {
            const result = await generateMonthlyInvoicesAction(role, farmerId);
            if (result.success) {
                toast({
                    title: 'Invoices Generated!',
                    description: result.message,
                });
                router.refresh();
            } else {
                toast({
                    variant: 'destructive',
                    title: 'Generation Failed',
                    description: result.message,
                });
            }
        });
    };

    return (
        <Button onClick={handleGenerate} disabled={isPending}>
            {isPending ? (
                <Loader className="mr-2 h-4 w-4 animate-spin" />
            ) : (
                <FilePlus2 className="mr-2 h-4 w-4" />
            )}
            Generate Monthly Invoices
        </Button>
    );
}
