
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Phone, Star, User } from "lucide-react";

export interface Contact {
  id: string;
  name: string;
  phone: string;
  isPrimary: boolean;
}

interface EmergencyContactsCardProps {
  contacts: Contact[];
}

export function EmergencyContactsCard({ contacts }: EmergencyContactsCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-6 w-6" />
          Emergency Contacts
        </CardTitle>
        <CardDescription>
          These contacts will be alerted in an emergency.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {contacts.map((contact, index) => (
            <div key={contact.id} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarFallback>{contact.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{contact.name}</p>
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Phone className="h-3 w-3" />
                    <span>{contact.phone}</span>
                  </div>
                </div>
              </div>
              {contact.isPrimary && (
                <div className="flex items-center gap-1 text-xs text-amber-500 font-semibold">
                  <Star className="h-4 w-4 fill-current" />
                  <span>Primary</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
