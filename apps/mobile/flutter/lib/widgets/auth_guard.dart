import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../screens/login_screen.dart';
import '../providers/auth_provider.dart';

class AuthGuard extends ConsumerWidget {
  final Widget child;
  final bool internalOnly;
  final bool adminOnly;

  const AuthGuard({
    super.key, 
    required this.child,
    this.internalOnly = false,
    this.adminOnly = false,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    if (Supabase.instance.client.auth.currentSession == null) {
      return const LoginScreen();
    }
    
    if (!internalOnly && !adminOnly) {
       return child;
    }

    final authProfileAsync = ref.watch(authProfileProvider);
    
    return authProfileAsync.when(
      data: (profile) {
         final role = profile.role;
         final isPartner = role == 'PARTNER_USER' || role == 'HUB_MANAGER' || profile.logisticsPartnerId != null;
         final isSuperAdmin = role == 'SUPER_ADMIN';

         if (internalOnly && isPartner) {
           return const _UnauthorizedScreen();
         }
         if (adminOnly && !isSuperAdmin) {
           return const _UnauthorizedScreen();
         }
         
         return child;
      },
      loading: () => const Scaffold(backgroundColor: Colors.black, body: Center(child: CircularProgressIndicator())),
      error: (_, __) => const LoginScreen(),
    );
  }
}

class _UnauthorizedScreen extends StatelessWidget {
  const _UnauthorizedScreen();
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      appBar: AppBar(
        title: const Text('Unauthorized', style: TextStyle(color: Colors.white)),
        backgroundColor: Colors.black,
        iconTheme: const IconThemeData(color: Colors.white),
      ),
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.security, size: 64, color: Colors.redAccent),
            const SizedBox(height: 16),
            const Text('You do not have permission to view this page.', style: TextStyle(color: Colors.white70)),
            const SizedBox(height: 16),
            ElevatedButton(
              style: ElevatedButton.styleFrom(backgroundColor: Colors.green),
              onPressed: () => Navigator.of(context).pushReplacementNamed('/my_deliveries'),
              child: const Text('Go to My Deliveries', style: TextStyle(color: Colors.white)),
            )
          ],
        )
      )
    );
  }
}
