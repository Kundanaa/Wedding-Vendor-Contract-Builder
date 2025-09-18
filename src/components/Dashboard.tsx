import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AuthService, ContractService, Contract } from "@/lib/auth";
import { ContractForm } from "./ContractForm";
import { ContractView } from "./ContractView";
import { LogOut, Plus, FileText, CheckCircle2, Edit3 } from "lucide-react";

export const Dashboard = () => {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [view, setView] = useState<'dashboard' | 'create' | 'view'>('dashboard');
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const user = AuthService.getCurrentUser();

  useEffect(() => {
    if (user) {
      loadContracts();
    }
  }, [user]);

  const loadContracts = () => {
    if (user) {
      const userContracts = ContractService.getContracts(user.id);
      setContracts(userContracts);
    }
  };

  const handleLogout = () => {
    AuthService.logout();
    window.location.reload();
  };

  const handleContractSaved = () => {
    loadContracts();
    setView('dashboard');
  };

  const handleContractUpdated = () => {
    loadContracts();
    setView('dashboard');
  };

  const openContract = (contract: Contract) => {
    setSelectedContract(contract);
    setView('view');
  };

  const getVendorIcon = (type: string) => {
    switch (type) {
      case 'photographer': return '📸';
      case 'caterer': return '🍽️';
      case 'florist': return '🌸';
      default: return '💼';
    }
  };

  if (view === 'create') {
    return (
      <ContractForm
        onSave={handleContractSaved}
        onCancel={() => setView('dashboard')}
      />
    );
  }

  if (view === 'view' && selectedContract) {
    return (
      <ContractView
        contract={selectedContract}
        onUpdate={handleContractUpdated}
        onBack={() => setView('dashboard')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Header */}
      <header className="bg-card/80 backdrop-blur-sm border-b shadow-card sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="text-2xl">
              {getVendorIcon(user?.vendorType || '')}
            </div>
            <div>
              <h1 className="text-xl font-semibold">Contract Dashboard</h1>
              <p className="text-sm text-muted-foreground">{user?.name}</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="hover:bg-destructive hover:text-destructive-foreground transition-all duration-300"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Stats & Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gradient-primary text-primary-foreground shadow-elegant">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Total Contracts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{contracts.length}</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-accent text-accent-foreground shadow-elegant">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Signed Contracts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {contracts.filter(c => c.status === 'signed').length}
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card hover:shadow-elegant transition-all duration-300">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => setView('create')}
                className="w-full bg-gradient-primary hover:shadow-glow transition-all duration-300"
              >
                <Plus className="w-4 h-4 mr-2" />
                New Contract
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Contracts List */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Your Contracts
            </CardTitle>
            <CardDescription>
              Manage and track all your wedding vendor contracts
            </CardDescription>
          </CardHeader>
          <CardContent>
            {contracts.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No contracts yet</h3>
                <p className="text-muted-foreground mb-6">
                  Create your first contract to get started
                </p>
                <Button
                  onClick={() => setView('create')}
                  className="bg-gradient-primary hover:shadow-glow transition-all duration-300"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create First Contract
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {contracts.map((contract) => (
                  <Card 
                    key={contract.id} 
                    className="hover:shadow-card transition-all duration-300 cursor-pointer border-l-4 border-l-primary"
                    onClick={() => openContract(contract)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-lg">{contract.clientName}</h3>
                            <Badge 
                              variant={contract.status === 'signed' ? 'default' : 'secondary'}
                              className={contract.status === 'signed' ? 'bg-success text-success-foreground' : ''}
                            >
                              {contract.status === 'signed' ? (
                                <>
                                  <CheckCircle2 className="w-3 h-3 mr-1" />
                                  Signed
                                </>
                              ) : (
                                <>
                                  <Edit3 className="w-3 h-3 mr-1" />
                                  Draft
                                </>
                              )}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-muted-foreground">
                            <div>
                              <span className="font-medium">Date:</span>
                              <br />
                              {new Date(contract.eventDate).toLocaleDateString()}
                            </div>
                            <div>
                              <span className="font-medium">Venue:</span>
                              <br />
                              {contract.eventVenue}
                            </div>
                            <div>
                              <span className="font-medium">Package:</span>
                              <br />
                              {contract.servicePackage}
                            </div>
                            <div>
                              <span className="font-medium">Amount:</span>
                              <br />
                              ${contract.amount.toLocaleString()}
                            </div>
                          </div>
                        </div>
                        <div className="text-right text-xs text-muted-foreground">
                          Created {new Date(contract.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};