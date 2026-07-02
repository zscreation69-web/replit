import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { CalendarIcon, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { products } from "../data/products";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";

const formSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters."),
  mobileNumber: z.string().regex(/^[0-9]{10}$/, "Must be a valid 10-digit number."),
  whatsappNumber: z.string().regex(/^[0-9]{10}$/, "Must be a valid 10-digit number."),
  sameAsMobile: z.boolean().default(false),
  email: z.string().email("Must be a valid email.").optional().or(z.literal("")),
  address: z.string().min(5, "Address is required."),
  productId: z.string().min(1, "Please select a phone."),
  color: z.string().min(1, "Please select a color."),
  storage: z.string().min(1, "Please select storage variant."),
  quantity: z.coerce.number().min(1).max(5),
  date: z.date({
    required_error: "Please select a preferred date.",
  }),
  paymentMethod: z.enum(["store", "cod"], {
    required_error: "Please select a payment method.",
  }),
  remarks: z.string().optional(),
});

export function BookingForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successData, setSuccessData] = useState<any>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      mobileNumber: "",
      whatsappNumber: "",
      sameAsMobile: false,
      email: "",
      address: "",
      productId: "",
      color: "",
      storage: "",
      quantity: 1,
      paymentMethod: "store",
      remarks: "",
    },
  });

  const selectedProductId = form.watch("productId");
  const selectedProduct = products.find((p) => p.id === selectedProductId);

  useEffect(() => {
    const handler = (e: Event) => {
      const { productId } = (e as CustomEvent).detail;
      form.setValue("productId", productId);
      form.setValue("color", "");
      form.setValue("storage", "");
    };
    window.addEventListener("itunes:book-product", handler);
    return () => window.removeEventListener("itunes:book-product", handler);
  }, [form]);

  const handleSameAsMobileChange = (checked: boolean) => {
    form.setValue("sameAsMobile", checked);
    if (checked) {
      form.setValue("whatsappNumber", form.getValues("mobileNumber"));
    } else {
      form.setValue("whatsappNumber", "");
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    // Simulate network request
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    const bookingId = `IT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    setSuccessData({ ...values, bookingId, product: selectedProduct });
    setIsSubmitting(false);
    form.reset();
  }

  const generateWhatsAppLink = () => {
    if (!successData) return "#";
    const text = `Hi I-TUNES! I've placed a booking on your website.\n\n*Booking ID:* ${successData.bookingId}\n*Product:* ${successData.product.brand} ${successData.product.model}\n*Variant:* ${successData.storage}, ${successData.color}\n*Quantity:* ${successData.quantity}\n*Name:* ${successData.fullName}\n*Payment:* ${successData.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Pay at Store'}\n\nPlease confirm my booking!`;
    return `https://wa.me/919876543210?text=${encodeURIComponent(text)}`;
  };

  return (
    <section id="book-now" className="py-20 relative bg-background">
      <div className="container mx-auto px-4 md:px-6 max-w-4xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-5xl font-bold mb-4 text-white">Book Your Device</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Reserve your premium smartphone today and pick it up from our store or get it delivered to your doorstep. No upfront payment required.
          </p>
        </div>

        <div className="glass-card p-6 md:p-10 rounded-2xl relative overflow-hidden">
          {/* Decorative glows */}
          <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-primary/10 blur-[100px] rounded-full pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-[200px] h-[200px] bg-accent/10 blur-[80px] rounded-full pointer-events-none" />

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 relative z-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Personal Details */}
                <div className="space-y-6">
                  <h3 className="text-xl font-semibold border-b border-white/10 pb-2">Personal Details</h3>
                  
                  <FormField control={form.control} name="fullName" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name <span className="text-destructive">*</span></FormLabel>
                      <FormControl><Input placeholder="John Doe" className="bg-background/50 border-white/10 focus:border-primary" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="mobileNumber" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mobile Number <span className="text-destructive">*</span></FormLabel>
                      <FormControl><Input placeholder="9876543210" maxLength={10} className="bg-background/50 border-white/10 focus:border-primary" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="sameAsMobile" render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md py-2">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={handleSameAsMobileChange} />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>WhatsApp is same as mobile</FormLabel>
                      </div>
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="whatsappNumber" render={({ field }) => (
                    <FormItem>
                      <FormLabel>WhatsApp Number <span className="text-destructive">*</span></FormLabel>
                      <FormControl><Input placeholder="9876543210" maxLength={10} disabled={form.watch("sameAsMobile")} className="bg-background/50 border-white/10 focus:border-primary disabled:opacity-50" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="email" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl><Input placeholder="john@example.com" type="email" className="bg-background/50 border-white/10 focus:border-primary" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="address" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Address / City <span className="text-destructive">*</span></FormLabel>
                      <FormControl><Textarea placeholder="Enter your full address" className="bg-background/50 border-white/10 focus:border-primary resize-none" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                {/* Product Details */}
                <div className="space-y-6">
                  <h3 className="text-xl font-semibold border-b border-white/10 pb-2">Product Details</h3>

                  <FormField control={form.control} name="productId" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Select Phone <span className="text-destructive">*</span></FormLabel>
                      <Select onValueChange={(val) => {
                        field.onChange(val);
                        form.setValue("color", "");
                        form.setValue("storage", "");
                      }} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-background/50 border-white/10 focus:border-primary">
                            <SelectValue placeholder="Choose a model" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-card border-white/10 text-white">
                          {products.map((p) => (
                            <SelectItem key={p.id} value={p.id} className="hover:bg-primary/20">
                              {p.brand} {p.model}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="color" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Colour <span className="text-destructive">*</span></FormLabel>
                        <Select onValueChange={field.onChange} value={field.value} disabled={!selectedProduct}>
                          <FormControl>
                            <SelectTrigger className="bg-background/50 border-white/10 focus:border-primary">
                              <SelectValue placeholder="Select Color" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-card border-white/10 text-white">
                            {selectedProduct?.colors.map((c) => (
                              <SelectItem key={c} value={c} className="hover:bg-primary/20">{c}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <FormField control={form.control} name="storage" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Storage <span className="text-destructive">*</span></FormLabel>
                        <Select onValueChange={field.onChange} value={field.value} disabled={!selectedProduct}>
                          <FormControl>
                            <SelectTrigger className="bg-background/50 border-white/10 focus:border-primary">
                              <SelectValue placeholder="Select Variant" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-card border-white/10 text-white">
                            {selectedProduct?.storage.split(",").map((s) => (
                              <SelectItem key={s.trim()} value={s.trim()} className="hover:bg-primary/20">{s.trim()}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="quantity" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quantity</FormLabel>
                        <FormControl><Input type="number" min={1} max={5} className="bg-background/50 border-white/10 focus:border-primary" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <FormField control={form.control} name="date" render={({ field }) => (
                      <FormItem className="flex flex-col pt-2">
                        <FormLabel>Preferred Date <span className="text-destructive">*</span></FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button variant={"outline"} className={cn("pl-3 text-left font-normal bg-background/50 border-white/10 focus:border-primary h-10", !field.value && "text-muted-foreground")}>
                                {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 bg-card border-white/10" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) => date < new Date(new Date().setHours(0,0,0,0))}
                              initialFocus
                              className="bg-card text-white pointer-events-auto"
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>

                  <FormField control={form.control} name="paymentMethod" render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>Payment Method <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1">
                          <FormItem className="flex items-center space-x-3 space-y-0 p-3 rounded-lg border border-white/5 bg-background/30 cursor-pointer hover:bg-background/50 transition-colors">
                            <FormControl><RadioGroupItem value="store" /></FormControl>
                            <FormLabel className="font-normal cursor-pointer w-full">Pay at Store (Pickup)</FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-3 space-y-0 p-3 rounded-lg border border-white/5 bg-background/30 cursor-pointer hover:bg-background/50 transition-colors">
                            <FormControl><RadioGroupItem value="cod" /></FormControl>
                            <FormLabel className="font-normal cursor-pointer w-full">Cash / UPI on Delivery</FormLabel>
                          </FormItem>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                </div>
              </div>

              <div className="pt-6 border-t border-white/10">
                <Button type="submit" disabled={isSubmitting} className="w-full h-14 text-lg font-bold rounded-xl shadow-[0_0_20px_rgba(0,180,255,0.2)] hover:shadow-[0_0_30px_rgba(0,180,255,0.4)] transition-all">
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Confirming Booking...
                    </>
                  ) : (
                    "Confirm Booking"
                  )}
                </Button>
                <p className="text-center text-xs text-muted-foreground mt-4">
                  No online payment is required. Our team will contact you to confirm the order details.
                </p>
              </div>
            </form>
          </Form>
        </div>
      </div>

      <Dialog open={!!successData} onOpenChange={() => setSuccessData(null)}>
        <DialogContent className="sm:max-w-md bg-card border-white/10 text-white">
          <DialogHeader>
            <div className="mx-auto w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mb-4">
              <CheckCircle2 className="w-10 h-10 text-green-500" />
            </div>
            <DialogTitle className="text-center text-2xl">Booking Confirmed!</DialogTitle>
            <DialogDescription className="text-center text-muted-foreground">
              Thank you for choosing I-TUNES. Your booking has been successfully recorded.
            </DialogDescription>
          </DialogHeader>
          
          {successData && (
            <div className="bg-background/50 rounded-lg p-4 my-4 border border-white/5 space-y-3">
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="text-muted-foreground">Booking ID</span>
                <span className="font-mono font-bold text-primary">{successData.bookingId}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="text-muted-foreground">Product</span>
                <span className="font-medium text-right max-w-[60%]">{successData.product?.brand} {successData.product?.model}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="text-muted-foreground">Variant</span>
                <span className="font-medium text-right max-w-[60%]">{successData.storage}, {successData.color}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment</span>
                <span className="font-medium">{successData.paymentMethod === 'cod' ? 'On Delivery' : 'At Store'}</span>
              </div>
            </div>
          )}

          <DialogFooter className="flex-col sm:flex-col gap-3 sm:space-x-0">
            <Button className="w-full bg-[#25D366] hover:bg-[#20bd5a] text-white" asChild>
              <a href={generateWhatsAppLink()} target="_blank" rel="noopener noreferrer">
                Share on WhatsApp
              </a>
            </Button>
            <Button variant="outline" className="w-full bg-transparent border-white/20 hover:bg-white/5 text-white" onClick={() => setSuccessData(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
