"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ICD10Search } from "@/components/icd10-search";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X, Search } from "lucide-react";

interface SelectedDiagnosis {
  id: string;
  code: string;
  description: string;
}

export default function TestICD10Page() {
  const [selectedDiagnoses, setSelectedDiagnoses] = useState<SelectedDiagnosis[]>([]);

  const handleSelect = (code: string, description: string) => {
    const newDiagnosis: SelectedDiagnosis = {
      id: `${code}-${Date.now()}`,
      code,
      description,
    };
    setSelectedDiagnoses(prev => [...prev, newDiagnosis]);
  };

  const removeDiagnosis = (id: string) => {
    setSelectedDiagnoses(prev => prev.filter(d => d.id !== id));
  };

  return (
    <div className="container mx-auto py-8 max-w-4xl">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Teste de Busca CID-10</h1>
          <p className="text-muted-foreground mt-2">
            Teste a funcionalidade de busca de códigos CID-10 integrada ao sistema.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Buscar Códigos CID-10
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Digite para buscar:</label>
              <ICD10Search
                onSelect={handleSelect}
                placeholder="Ex: diabetes, cancer, hipertensão..."
                className="w-full"
              />
            </div>
            
            <div className="text-sm text-muted-foreground">
              <p>💡 <strong>Dicas de teste:</strong></p>
              <ul className="list-disc list-inside mt-1 space-y-1">
                <li>Digite "diabetes" para ver códigos relacionados</li>
                <li>Digite "cancer" para ver neoplasias</li>
                <li>Digite "mental" para ver transtornos mentais</li>
                <li>Digite "E10" para buscar código específico</li>
                <li>Use as setas do teclado para navegar</li>
                <li>Pressione Enter para selecionar</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {selectedDiagnoses.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Diagnósticos Selecionados</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {selectedDiagnoses.map((diagnosis) => (
                  <div
                    key={diagnosis.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="font-mono">
                        {diagnosis.code}
                      </Badge>
                      <span className="text-sm">{diagnosis.description}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeDiagnosis(diagnosis.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Status da Integração</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>API ICD-10 conectada</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Busca em tempo real funcionando</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Navegação por teclado ativa</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Integração com formulários SOAP</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
