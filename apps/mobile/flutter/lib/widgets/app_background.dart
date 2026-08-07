import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/theme_provider.dart';

class AppBackground extends ConsumerWidget {
  final Widget child;

  const AppBackground({super.key, required this.child});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final screenWidth = MediaQuery.of(context).size.width;

    return Container(
      width: double.infinity,
      height: double.infinity,
      color: const Color(0xFF0B141A), // WhatsApp Dark Background
      child: Stack(
        children: [
          // Top Left Teal (at 0% 0%)
          Positioned(
            top: -200,
            left: -200,
            child: Container(
              width: 500,
              height: 500,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                gradient: RadialGradient(
                  colors: [
                    const Color(0xFF075E54).withOpacity(0.18),
                    const Color(0xFF075E54).withOpacity(0.0),
                  ],
                ),
              ),
            ),
          ),
          
          // Top Center WhatsApp Green (at 50% 0%)
          Positioned(
            top: -200,
            left: screenWidth / 2 - 250,
            child: Container(
              width: 500,
              height: 500,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                gradient: RadialGradient(
                  colors: [
                    const Color(0xFF128C7E).withOpacity(0.15),
                    const Color(0xFF128C7E).withOpacity(0.0),
                  ],
                ),
              ),
            ),
          ),
          
          // Top Right Emerald Green (at 100% 0%)
          Positioned(
            top: -200,
            right: -200,
            child: Container(
              width: 500,
              height: 500,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                gradient: RadialGradient(
                  colors: [
                    const Color(0xFF25D366).withOpacity(0.08),
                    const Color(0xFF25D366).withOpacity(0.0),
                  ],
                ),
              ),
            ),
          ),
          
          // Bottom Center Dark Teal (at 50% 100%)
          Positioned(
            bottom: -200,
            left: screenWidth / 2 - 250,
            child: Container(
              width: 500,
              height: 500,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                gradient: RadialGradient(
                  colors: [
                    const Color(0xFF075E54).withOpacity(0.12),
                    const Color(0xFF075E54).withOpacity(0.0),
                  ],
                ),
              ),
            ),
          ),
          
          // Foreground content
          Positioned.fill(
            child: child,
          ),
        ],
      ),
    );
  }
}
