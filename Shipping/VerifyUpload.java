import java.io.*;
import java.util.jar.*;
import java.security.cert.*;
import java.util.Locale;
class VerifyUpload {
    public static void main(String[] args) throws Exception {
        X509Certificate expected;
        try (InputStream in=new FileInputStream(args[1])) {
            expected=(X509Certificate)CertificateFactory.getInstance("X.509").generateCertificate(in);
        }
        expected.checkValidity();
        if (expected.getSubjectX500Principal().getName().toUpperCase(Locale.ROOT).contains("CN=ANDROID DEBUG"))
            throw new SecurityException("Debug certificate");
        int checked=0;
        try (JarFile jar=new JarFile(args[0],true)) {
            var entries=jar.entries();
            while(entries.hasMoreElements()){
                JarEntry e=entries.nextElement();
                if(e.isDirectory()||e.getName().toUpperCase(Locale.ROOT).matches("META-INF/(MANIFEST\\.MF|[^/]+\\.(SF|RSA|DSA|EC))"))continue;
                try(InputStream stream=jar.getInputStream(e)){stream.transferTo(OutputStream.nullOutputStream());}
                var signers=e.getCodeSigners();
                if(signers==null||signers.length!=1||!expected.equals(signers[0].getSignerCertPath().getCertificates().get(0)))
                    throw new SecurityException("Unexpected signer: "+e.getName());
                checked++;
            }
        }
        if(checked==0)throw new SecurityException("No signed content");
        System.out.println("Verified entries: "+checked);
    }
}
