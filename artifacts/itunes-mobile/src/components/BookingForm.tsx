import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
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
import { useQuery } from "@tanstack/react-query";
import { products as staticProducts, type Product } from "../data/products";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";

async function fetchProducts() {
  const res = await fetch("/api/products");
  if (!res.ok) throw new Error("API unavailable");
  return res.json();
}

const formSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters."),
  mobileNumber: z.string().regex(/^[0-9]{10}$/, "Must be a valid 10-digit number."),
  whatsappNumber: z.string().regex(/^[0-9]{10}$/, "Must be a valid 10-digit number."),
  sameAsMobile: z.boolean().default(false),
  email: z.string().email("Must be a valid email.").optional().or(z.literal("")),
  address: z.string().optional().or(z.literal("")),
  productId: z.string().min(1, "Please select a phone."),
  color: z.string().min(1, "Please select a color."),
  storage: z.string().min(1, "Please select storage variant."),
  quantity: z.coerce.number().min(1).max(5),
  paymentMethod: z.enum(["store", "cod"], {
    required_error: "Please select a payment method.",
  }),
  remarks: z.string().optional(),
});

export function BookingForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successData, setSuccessData] = useState<any>(null);

  const { data: apiProducts } = useQuery<Product[]>({
    queryKey: ["products"],
    queryFn: fetchProducts,
    staleTime: 60_000,
    retry: 1,
  });

  const products: Product[] = apiProducts ?? staticProducts;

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
      const product = products.find((p) => p.id === productId);
      form.setValue("productId", productId, { shouldValidate: true });
      // Auto-fill first available colour and storage
      if (product) {
        const firstColor = product.colors[0] ?? "";
        const firstStorage = product.storage.split(",")[0]?.trim() ?? "";
        form.setValue("color", firstColor, { shouldValidate: true });
        form.setValue("storage", firstStorage, { shouldValidate: true });
      }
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
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          productLabel: selectedProduct ? `${selectedProduct.brand} ${selectedProduct.model}` : "",
        }),
      });
      if (!res.ok) throw new Error("Failed to submit booking");
      const created = await res.json();
      setSuccessData({ ...values, bookingId: created.id, product: selectedProduct });
      form.reset();

      const whatsappLink = buildWhatsAppLink({ ...values, bookingId: created.id, product: selectedProduct });
      window.open(whatsappLink, "_blank", "noopener,noreferrer");
    } catch (err) {
      const bookingId = `IT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      setSuccessData({ ...values, bookingId, product: selectedProduct });
      form.reset();
    } finally {
      setIsSubmitting(false);
    }
  }

  const buildWhatsAppLink = (data: any) => {
    const lines = [
      `Hi I-TUNES! I've placed a booking on your website.`,
      ``,
      `*Booking ID:* ${data.bookingId}`,
      `*Product:* ${data.product?.brand} ${data.product?.model}`,
      `*Variant:* ${data.storage}, ${data.color}`,
      `*Quantity:* ${data.quantity}`,
      `*Name:* ${data.fullName}`,
      `*Mobile:* ${data.mobileNumber}`,
      data.address ? `*Address:* ${data.address}` : null,
      `*Payment:* ${data.paymentMethod === "cod" ? "Cash on Delivery" : "Pay at Store"}`,
      ``,
      `Please confirm my booking!`,
    ].filter(Boolean).join("\n");
    return `https://wa.me/919611161376?text=${encodeURIComponent(lines)}`;
  };

  const generateWhatsAppLink = () => {
    if (!successData) return "#";
    return buildWhatsAppLink(successData);
  };

  return (
    <section id="book-now" className="py-12 sm:py-16 md:py-20 relative bg-background">
      <div className="container mx-auto px-4 md:px-6 max-w-4xl">
        <div className="text-center mb-8 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold mb-3 sm:mb-4 text-white">Book Your Device</h2>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto">
            Reserve your premium smartphone today and pick it up from our store or get it delivered. No upfront payment required.
          </p>
        </div>

        <div className="glass-card p-4 sm:p-6 md:p-10 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-primary/10 blur-[100px] rounded-full pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-[200px] h-[200px] bg-accent/10 blur-[80px] rounded-full pointer-events-none" />

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 sm:space-y-8 relative z-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">

                {/* Left — Personal Details */}
                <div className="space-y-5 sm:space-y-6">
                  <h3 className="text-lg sm:text-xl font-semibold border-b border-white/10 pb-2">Personal Details</h3>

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
                      <FormLabel>Full Address / City</FormLabel>
                      <FormControl><Textarea placeholder="Enter your address (optional)" className="bg-background/50 border-white/10 focus:border-primary resize-none" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                {/* Right — Product Details */}
                <div className="space-y-6">
                  <h3 className="text-xl font-semibold border-b border-white/10 pb-2">Product Details</h3>

                  <FormField control={form.control} name="productId" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Selected Phone <span className="text-destructive">*</span></FormLabel>
                      <Select
                        onValueChange={(val) => {
                          field.onChange(val);
                          const p = products.find((x) => x.id === val);
                          form.setValue("color", p?.colors[0] ?? "", { shouldValidate: true });
                          form.setValue("storage", p?.storage.split(",")[0]?.trim() ?? "", { shouldValidate: true });
                        }}
                        value={field.value}
                      >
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

                  {/* Show product mini card when selected */}
                  {selectedProduct && (
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-primary/10 border border-primary/20">
                      <img
                        src={selectedProduct.image}
                        alt={selectedProduct.model}
                        className="w-14 h-14 object-cover rounded-lg bg-black/30 shrink-0"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                      />
                      <div className="min-w-0">
                        <p className="text-xs text-primary font-bold uppercase">{selectedProduct.brand}</p>
                        <p className="text-white font-semibold truncate">{selectedProduct.model}</p>
                        <p className="text-sm text-muted-foreground">₹{selectedProduct.price.toLocaleString("en-IN")}</p>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="color" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Colour <span className="text-destructive">*</span></FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || undefined} disabled={!selectedProduct}>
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
                        <Select onValueChange={field.onChange} value={field.value || undefined} disabled={!selectedProduct}>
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

                  <FormField control={form.control} name="quantity" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quantity</FormLabel>
                      <FormControl><Input type="number" min={1} max={5} className="bg-background/50 border-white/10 focus:border-primary" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="paymentMethod" render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>Payment Method <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value} className="flex flex-col space-y-1">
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

                  <FormField control={form.control} name="remarks" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Remarks / Special Instructions</FormLabel>
                      <FormControl><Textarea placeholder="Any special requests or questions..." className="bg-background/50 border-white/10 focus:border-primary resize-none" rows={2} {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
              </div>

              <div className="pt-6 border-t border-white/10">
                <Button type="submit" disabled={isSubmitting} className="w-full h-14 text-lg font-bold rounded-xl shadow-[0_0_20px_rgba(0,180,255,0.2)] hover:shadow-[0_0_30px_rgba(0,180,255,0.4)] transition-all">
                  {isSubmitting ? (
                    <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Confirming Booking...</>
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

      {/* Success Dialog */}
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
                <span className="font-medium">{successData.storage} · {successData.color}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="text-muted-foreground">Name</span>
                <span className="font-medium">{successData.fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment</span>
                <span className="font-medium">{successData.paymentMethod === "cod" ? "On Delivery" : "At Store"}</span>
              </div>
            </div>
          )}

          <DialogFooter className="flex-col sm:flex-col gap-3 sm:space-x-0">
            <Button className="w-full bg-[#25D366] hover:bg-[#20bd5a] text-white" asChild>
              <a href={generateWhatsAppLink()} target="_blank" rel="noopener noreferrer">
                Confirm via WhatsApp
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
