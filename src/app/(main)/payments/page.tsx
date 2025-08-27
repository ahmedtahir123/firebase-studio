import { PageHeader } from '@/components/shared/page-header';

export default function PaymentsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Financial Management"
        description="Track payments, manage expenses, and view financial reports."
      />
      <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm">
        <div className="flex flex-col items-center gap-1 text-center">
          <h3 className="text-2xl font-bold tracking-tight">
            Payments Module Coming Soon
          </h3>
          <p className="text-sm text-muted-foreground">
            Check back later for financial management features.
          </p>
        </div>
      </div>
    </div>
  );
}
