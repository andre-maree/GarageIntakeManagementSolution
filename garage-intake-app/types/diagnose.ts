export interface DiagnoseRequest {
  customerDescription: string;
}

export interface DiagnoseResult {
  primary_issue: string;
  category: string;
  urgency_level: 'Low' | 'Medium' | 'High' | 'Critical';
  estimated_hours: number;
  recommended_specialist: string;
  customer_timeline: string;
  is_drivable: boolean;
}
