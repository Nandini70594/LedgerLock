// import { useState } from 'react';
// import { useForm } from 'react-hook-form';
// import { zodResolver } from '@hookform/resolvers/zod';
// import * as z from 'zod';
// import { useAuth } from '@/contexts/AuthContext';
// import { Button } from '@/components/ui/button';
// import { Input } from '@/components/ui/input';
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
// import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
// import { ThemeToggle } from '@/components/shared/ThemeToggle';
// import { Shield, Loader2 } from 'lucide-react';
// import { Link } from 'react-router-dom';
// import { toast } from 'sonner';
// import { SECURITY_QUESTIONS } from '@/lib/constants';

// const signupSchema = z.object({
//   name: z.string().min(2, 'Name must be at least 2 characters'),
//   email: z.string().email('Invalid email address'),
//   password: z.string().min(8, 'Password must be at least 8 characters'),
//   confirmPassword: z.string(),
//   role: z.enum(['LAWYER', 'ADMIN', 'VIEWER']),
//   question1: z.string(),
//   answer1: z.string().min(1, 'Answer is required'),
//   question2: z.string(),
//   answer2: z.string().min(1, 'Answer is required'),
//   question3: z.string(),
//   answer3: z.string().min(1, 'Answer is required'),
// }).refine((data) => data.password === data.confirmPassword, {
//   message: "Passwords don't match",
//   path: ['confirmPassword'],
// });

// type SignupForm = z.infer<typeof signupSchema>;

// const Signup = () => {
//   const { signup } = useAuth();
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   const form = useForm<SignupForm>({
//     resolver: zodResolver(signupSchema),
//     defaultValues: {
//       name: '',
//       email: '',
//       password: '',
//       confirmPassword: '',
//       role: 'LAWYER',
//       question1: SECURITY_QUESTIONS[0].id,
//       answer1: '',
//       question2: SECURITY_QUESTIONS[1].id,
//       answer2: '',
//       question3: SECURITY_QUESTIONS[2].id,
//       answer3: '',
//     },
//   });

//   const onSubmit = async (data: SignupForm) => {
//     setIsSubmitting(true);
//     try {
//       await signup({
//         name: data.name,
//         email: data.email,
//         password: data.password,
//         role: data.role as any,
//         securityQuestions: [
//           { questionId: data.question1, answer: data.answer1 },
//           { questionId: data.question2, answer: data.answer2 },
//           { questionId: data.question3, answer: data.answer3 },
//         ],
//       });
//       toast.success('Account created successfully!');
//     } catch (error) {
//       toast.error('Signup failed. Please try again.');
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-background p-4">
//       <div className="absolute top-4 right-4">
//         <ThemeToggle />
//       </div>

//       <Card className="w-full max-w-2xl">
//         <CardHeader className="text-center space-y-4">
//           <div className="flex justify-center">
//             <div className="flex items-center gap-2">
//               <Shield className="h-10 w-10 text-success" />
//               <span className="text-2xl font-bold">LEDGERLOCK</span>
//             </div>
//           </div>
//           <CardTitle className="text-2xl">Create Account</CardTitle>
//           <CardDescription>
//             Join the secure blockchain evidence management platform
//           </CardDescription>
//         </CardHeader>
//         <CardContent>
//           <Form {...form}>
//             <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 <FormField
//                   control={form.control}
//                   name="name"
//                   render={({ field }) => (
//                     <FormItem>
//                       <FormLabel>Full Name</FormLabel>
//                       <FormControl>
//                         <Input placeholder="John Doe" {...field} />
//                       </FormControl>
//                       <FormMessage />
//                     </FormItem>
//                   )}
//                 />

//                 <FormField
//                   control={form.control}
//                   name="email"
//                   render={({ field }) => (
//                     <FormItem>
//                       <FormLabel>Email</FormLabel>
//                       <FormControl>
//                         <Input placeholder="lawyer@lawfirm.com" type="email" {...field} />
//                       </FormControl>
//                       <FormMessage />
//                     </FormItem>
//                   )}
//                 />
//               </div>

//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 <FormField
//                   control={form.control}
//                   name="password"
//                   render={({ field }) => (
//                     <FormItem>
//                       <FormLabel>Password</FormLabel>
//                       <FormControl>
//                         <Input placeholder="••••••••" type="password" {...field} />
//                       </FormControl>
//                       <FormMessage />
//                     </FormItem>
//                   )}
//                 />

//                 <FormField
//                   control={form.control}
//                   name="confirmPassword"
//                   render={({ field }) => (
//                     <FormItem>
//                       <FormLabel>Confirm Password</FormLabel>
//                       <FormControl>
//                         <Input placeholder="••••••••" type="password" {...field} />
//                       </FormControl>
//                       <FormMessage />
//                     </FormItem>
//                   )}
//                 />
//               </div>

//               <FormField
//                 control={form.control}
//                 name="role"
//                 render={({ field }) => (
//                   <FormItem>
//                     <FormLabel>Role</FormLabel>
//                     <Select onValueChange={field.onChange} defaultValue={field.value}>
//                       <FormControl>
//                         <SelectTrigger>
//                           <SelectValue placeholder="Select role" />
//                         </SelectTrigger>
//                       </FormControl>
//                       <SelectContent>
//                         <SelectItem value="LAWYER">Lawyer</SelectItem>
//                         <SelectItem value="ADMIN">Administrator</SelectItem>
//                         <SelectItem value="VIEWER">Viewer</SelectItem>
//                       </SelectContent>
//                     </Select>
//                     <FormMessage />
//                   </FormItem>
//                 )}
//               />

//               <div className="space-y-3 border-t pt-4">
//                 <h3 className="font-medium text-sm">Security Questions</h3>
                
//                 {[1, 2, 3].map((num) => (
//                   <div key={num} className="space-y-2">
//                     <FormField
//                       control={form.control}
//                       name={`question${num}` as any}
//                       render={({ field }) => (
//                         <FormItem>
//                           <Select onValueChange={field.onChange} defaultValue={field.value}>
//                             <FormControl>
//                               <SelectTrigger>
//                                 <SelectValue />
//                               </SelectTrigger>
//                             </FormControl>
//                             <SelectContent>
//                               {SECURITY_QUESTIONS.map((q) => (
//                                 <SelectItem key={q.id} value={q.id}>
//                                   {q.question}
//                                 </SelectItem>
//                               ))}
//                             </SelectContent>
//                           </Select>
//                           <FormMessage />
//                         </FormItem>
//                       )}
//                     />
//                     <FormField
//                       control={form.control}
//                       name={`answer${num}` as any}
//                       render={({ field }) => (
//                         <FormItem>
//                           <FormControl>
//                             <Input placeholder="Your answer" {...field} />
//                           </FormControl>
//                           <FormMessage />
//                         </FormItem>
//                       )}
//                     />
//                   </div>
//                 ))}
//               </div>

//               <Button type="submit" className="w-full" disabled={isSubmitting}>
//                 {isSubmitting ? (
//                   <>
//                     <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//                     Creating account...
//                   </>
//                 ) : (
//                   'Create Account'
//                 )}
//               </Button>

//               <div className="text-center text-sm text-muted-foreground">
//                 Already have an account?{' '}
//                 <Link to="/login" className="text-primary hover:underline font-medium">
//                   Login
//                 </Link>
//               </div>
//             </form>
//           </Form>
//         </CardContent>
//       </Card>
//     </div>
//   );
// };

// export default Signup;


// src/pages/auth/Signup.tsx
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { Shield, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { SECURITY_QUESTIONS } from '@/lib/constants';

const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
  role: z.enum(['LAWYER', 'ADMIN', 'VIEWER']),
  question1: z.string(),
  answer1: z.string().min(1, 'Answer is required'),
  question2: z.string(),
  answer2: z.string().min(1, 'Answer is required'),
  question3: z.string(),
  answer3: z.string().min(1, 'Answer is required'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type SignupForm = z.infer<typeof signupSchema>;

const Signup = () => {
  const { signup, isLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: 'LAWYER',
      question1: SECURITY_QUESTIONS[0]?.id || '',
      answer1: '',
      question2: SECURITY_QUESTIONS[1]?.id || '',
      answer2: '',
      question3: SECURITY_QUESTIONS[2]?.id || '',
      answer3: '',
    },
  });

  const onSubmit = async (data: SignupForm) => {
    setIsSubmitting(true);
    try {
      await signup({
        name: data.name,
        email: data.email,
        password: data.password,
        role: data.role as any,
        securityQuestions: [
          { questionId: data.question1, answer: data.answer1 },
          { questionId: data.question2, answer: data.answer2 },
          { questionId: data.question3, answer: data.answer3 },
        ],
      });
      toast.success('Account created successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Signup failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="flex items-center gap-2">
              <Shield className="h-10 w-10 text-success" />
              <span className="text-2xl font-bold">LEDGERLOCK</span>
            </div>
          </div>
          <CardTitle className="text-2xl">Create Account</CardTitle>
          <CardDescription>
            Join the secure blockchain evidence management platform
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input placeholder="lawyer@lawfirm.com" type="email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input placeholder="••••••••" type="password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirm Password</FormLabel>
                      <FormControl>
                        <Input placeholder="••••••••" type="password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select role" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="LAWYER">Lawyer</SelectItem>
                        <SelectItem value="ADMIN">Administrator</SelectItem>
                        <SelectItem value="VIEWER">Viewer</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-3 border-t pt-4">
                <h3 className="font-medium text-sm">Security Questions</h3>

                {[1, 2, 3].map((num) => (
                  <div key={num} className="space-y-2">
                    <FormField
                      control={form.control}
                      name={`question${num}` as any}
                      render={({ field }) => (
                        <FormItem>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {SECURITY_QUESTIONS.map((q) => (
                                <SelectItem key={q.id} value={q.id}>
                                  {q.question}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`answer${num}` as any}
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input placeholder="Your answer" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                ))}
              </div>

              <Button 
                type="submit" 
                className="w-full" 
                disabled={isSubmitting || isLoading}
              >
                {isSubmitting || isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating account...
                  </>
                ) : (
                  'Create Account'
                )}
              </Button>

              <div className="text-center text-sm text-muted-foreground">
                Already have an account?{' '}
                <Link to="/login" className="text-primary hover:underline font-medium">
                  Login
                </Link>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Signup;
