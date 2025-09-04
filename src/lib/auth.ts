import { NextAuthOptions } from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import { createClient } from '@supabase/supabase-js'

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === 'google' && user.email) {
        try {
          const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!,
            {
              auth: {
                autoRefreshToken: false,
                persistSession: false
              }
            }
          )

          // 检查用户是否已经是某个组织的成员
          const { data: existingMember } = await supabase
            .from('org_members')
            .select('id')
            .eq('user_id', user.id)
            .single()

          if (!existingMember) {
            // 创建新组织
            const { data: newOrg, error: orgError } = await supabase
              .from('organizations')
              .insert({
                name: `${user.name || user.email}'s Organization`,
                owner_user_id: user.id
              })
              .select('id')
              .single()

            if (orgError) {
              console.error('Error creating organization:', orgError)
              return false
            }

            // 创建组织成员关系
            const { error: memberError } = await supabase
              .from('org_members')
              .insert({
                org_id: newOrg.id,
                user_id: user.id,
                role: 'owner'
              })

            if (memberError) {
              console.error('Error creating org member:', memberError)
              return false
            }

            // 创建默认项目
            const { error: projectError } = await supabase
              .from('projects')
              .insert({
                name: 'Default Project',
                persona_json: {},
                project_slug: 'default-project',
                landing_mode: 'external',
                landing_base_url: 'https://example.com',
                analytics_mode: 'system_builtin',
                org_id: newOrg.id
              })

            if (projectError) {
              console.error('Error creating default project:', projectError)
              return false
            }

            console.log('Successfully created organization, membership, and default project for user:', user.id)
          }

          return true
        } catch (error) {
          console.error('Error in signIn callback:', error)
          return false
        }
      }
      return true
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub!
      }
      return session
    },
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id
      }
      return token
    },
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
  session: {
    strategy: 'jwt',
  },
}