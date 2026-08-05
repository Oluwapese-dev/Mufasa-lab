class LogisticsPartner {
  final String id;
  final String companyName;
  final String? region;
  final String? status;
  final String? contactName;
  final String? contactPhone;
  final String? contactEmail;

  LogisticsPartner({
    required this.id,
    required this.companyName,
    this.region,
    this.status,
    this.contactName,
    this.contactPhone,
    this.contactEmail,
  });

  factory LogisticsPartner.fromJson(Map<String, dynamic> json) {
    return LogisticsPartner(
      id: json['id'],
      companyName: json['company_name'],
      region: json['region'],
      status: json['status'],
      contactName: json['contact_name'],
      contactPhone: json['contact_phone'],
      contactEmail: json['contact_email'],
    );
  }
}