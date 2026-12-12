import java.util.Scanner;

public class FibonacciCipher {

    
    public static String encrypt(String text, int seed1, int seed2) {
        StringBuilder result = new StringBuilder();
        int a = ((seed1 % 26) + 26) % 26;
        int b = ((seed2 % 26) + 26) % 26;

        for (int i = 0; i < text.length(); i++) {
            char ch = Character.toUpperCase(text.charAt(i));
            if (ch >= 'A' && ch <= 'Z') {
                int c = (ch - 'A' + a) % 26;
                result.append((char) (c + 'A'));
                int next = (a + b) % 26;     
                a = b;
                b = next;
            } else {
                result.append(ch);
            }
        }
        return result.toString();
    }

    public static String decrypt(String text, int seed1, int seed2) {
        StringBuilder result = new StringBuilder();
        int a = ((seed1 % 26) + 26) % 26;
        int b = ((seed2 % 26) + 26) % 26;

        for (int i = 0; i < text.length(); i++) {
            char ch = Character.toUpperCase(text.charAt(i));
            if (ch >= 'A' && ch <= 'Z') {
                int p = (ch - 'A' - a + 26) % 26;
                result.append((char) (p + 'A'));
                int next = (a + b) % 26;
                a = b;
                b = next;
            } else {
                result.append(ch);
            }
        }
        return result.toString();
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        System.out.print("Enter Plaintext: ");
        String plaintext = sc.nextLine();

        System.out.print("Enter key (two numbers, e.g. 1 1): ");
        int s1 = sc.nextInt();
        int s2 = sc.nextInt();

        String encrypted = encrypt(plaintext, s1, s2);
        System.out.println("Encrypted Text: " + encrypted);
        System.out.println("Decrypted Text: " + decrypt(encrypted, s1, s2));

        sc.close();
    }
}