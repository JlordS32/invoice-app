import { Link } from "react-router-dom";
import { Illustration } from "@/components/illustration";
import { EmptyState } from "@/components/data-table";
import { Button } from "@/components/ui/button";

interface FirstStepsProps {
  hasClients: boolean;
  onNewClient: () => void;
}

export function FirstSteps({ hasClients, onNewClient }: FirstStepsProps) {
  return (
    <EmptyState
      illustration={<Illustration name={hasClients ? "noInvoices" : "noClients"} />}
      title={hasClients ? "Make your first invoice" : "Add your first client"}
      body={
        hasClients
          ? "Pick a client, say what the work was, and send it. This page then shows what you are owed."
          : "A name is enough to start. You can also make an invoice right away and add the client there."
      }
      action={
        <div className="flex flex-wrap justify-center gap-2">
          {!hasClients && <Button onClick={onNewClient}>Add client</Button>}
          <Button asChild variant={hasClients ? "default" : "outline"}>
            <Link to="/invoices?new=1">New invoice</Link>
          </Button>
        </div>
      }
    />
  );
}
