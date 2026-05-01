import api from './api'
import type {
  Report,
  ReportCreate,
  ReportUpdate,
  ReportListResponse,
  ReportTemplate,
  ReportTemplateCreate,
  ReportTemplateListResponse,
  ScheduledReport,
  ScheduledReportCreate,
  ScheduledReportUpdate,
  ScheduledReportListResponse,
  ExportRequest,
  ReportType,
  ReportFormat,
  ReportStatus,
  ReportFrequency,
} from '@/types/report'

export const reportApi = {
  async listReports(params: {
    organization_id: string
    report_type?: ReportType
    status?: ReportStatus
    format?: ReportFormat
    skip?: number
    limit?: number
  }): Promise<ReportListResponse> {
    const queryParams = new URLSearchParams()
    queryParams.append('organization_id', params.organization_id)
    if (params.report_type) queryParams.append('report_type', params.report_type)
    if (params.status) queryParams.append('status', params.status)
    if (params.format) queryParams.append('format', params.format)
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    const response = await api.get<ReportListResponse>(`/api/v1/reports?${queryParams.toString()}`)
    return response.data
  },

  async getReport(id: string): Promise<Report> {
    const response = await api.get<Report>(`/api/v1/reports/${id}`)
    return response.data
  },

  async createReport(data: ReportCreate): Promise<Report> {
    const response = await api.post<Report>('/api/v1/reports', data)
    return response.data
  },

  async updateReport(id: string, data: ReportUpdate): Promise<Report> {
    const response = await api.put<Report>(`/api/v1/reports/${id}`, data)
    return response.data
  },

  async deleteReport(id: string): Promise<void> {
    await api.delete(`/api/v1/reports/${id}`)
  },

  async generateReport(id: string): Promise<Report> {
    const response = await api.post<Report>(`/api/v1/reports/${id}/generate`)
    return response.data
  },

  async downloadReport(id: string): Promise<Blob> {
    const response = await api.get(`/api/v1/reports/${id}/download`, {
      responseType: 'blob',
    })
    return response.data
  },
}

export const reportTemplateApi = {
  async listTemplates(params: {
    organization_id: string
    report_type?: ReportType
    skip?: number
    limit?: number
  }): Promise<ReportTemplateListResponse> {
    const queryParams = new URLSearchParams()
    queryParams.append('organization_id', params.organization_id)
    if (params.report_type) queryParams.append('report_type', params.report_type)
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    const response = await api.get<ReportTemplateListResponse>(`/api/v1/report-templates?${queryParams.toString()}`)
    return response.data
  },

  async getTemplate(id: string): Promise<ReportTemplate> {
    const response = await api.get<ReportTemplate>(`/api/v1/report-templates/${id}`)
    return response.data
  },

  async createTemplate(data: ReportTemplateCreate): Promise<ReportTemplate> {
    const response = await api.post<ReportTemplate>('/api/v1/report-templates', data)
    return response.data
  },

  async deleteTemplate(id: string): Promise<void> {
    await api.delete(`/api/v1/report-templates/${id}`)
  },
}

export const scheduledReportApi = {
  async listScheduledReports(params: {
    organization_id: string
    frequency?: ReportFrequency
    is_active?: boolean
    skip?: number
    limit?: number
  }): Promise<ScheduledReportListResponse> {
    const queryParams = new URLSearchParams()
    queryParams.append('organization_id', params.organization_id)
    if (params.frequency) queryParams.append('frequency', params.frequency)
    if (params.is_active !== undefined) queryParams.append('is_active', params.is_active.toString())
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    const response = await api.get<ScheduledReportListResponse>(`/api/v1/scheduled-reports?${queryParams.toString()}`)
    return response.data
  },

  async getScheduledReport(id: string): Promise<ScheduledReport> {
    const response = await api.get<ScheduledReport>(`/api/v1/scheduled-reports/${id}`)
    return response.data
  },

  async createScheduledReport(data: ScheduledReportCreate): Promise<ScheduledReport> {
    const response = await api.post<ScheduledReport>('/api/v1/scheduled-reports', data)
    return response.data
  },

  async updateScheduledReport(id: string, data: ScheduledReportUpdate): Promise<ScheduledReport> {
    const response = await api.put<ScheduledReport>(`/api/v1/scheduled-reports/${id}`, data)
    return response.data
  },

  async deleteScheduledReport(id: string): Promise<void> {
    await api.delete(`/api/v1/scheduled-reports/${id}`)
  },
}

export const exportApi = {
  async exportData(data: ExportRequest): Promise<Blob> {
    const response = await api.post('/api/v1/export', data, {
      responseType: 'blob',
    })
    return response.data
  },
}
