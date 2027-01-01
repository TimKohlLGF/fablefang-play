import java.io.*;
import java.util.zip.*;
import java.security.KeyStore;
import jdk.security.jarsigner.JarSigner;
class TestUpload {
 public static void main(String[] args) throws Exception {
   KeyStore store=KeyStore.getInstance(new File("test.p12"),"fixture".toCharArray());
   var entry=(KeyStore.PrivateKeyEntry)store.getEntry("test",new KeyStore.PasswordProtection("fixture".toCharArray()));
   try (var out=new ZipOutputStream(new FileOutputStream("unsigned.aab"))){
      out.putNextEntry(new ZipEntry("base/assets/test.txt"));out.write(42);out.closeEntry();
   }
   try (ZipFile zip=new ZipFile("unsigned.aab");var out=new FileOutputStream("signed.aab")){
      new JarSigner.Builder(entry).build().sign(zip,out);
   }
 }
}
